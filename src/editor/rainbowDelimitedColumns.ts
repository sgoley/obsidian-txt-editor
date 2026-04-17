import { RangeSetBuilder } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView, ViewPlugin, type ViewUpdate } from "@codemirror/view";
import { editorInfoField } from "obsidian";

const DECORATION_COUNT = 12;
const CSV_DELIMITER_CANDIDATES = [",", ";", "|", "\t"];
const MAX_DELIMITER_SAMPLE_LINES = 80;
const MAX_NON_EMPTY_SAMPLE_LINES = 30;

const COLUMN_DECORATIONS = Array.from({ length: DECORATION_COUNT }, (_, index) =>
	Decoration.mark({ class: `txt-editor-rainbow-col txt-editor-rainbow-col-${index}` }),
);

type ColoringContext = {
	delimiter: string | null;
	key: string;
};

type Segment = {
	start: number;
	end: number;
	column: number;
};

class RainbowDelimitedColumnsPlugin {
	decorations: DecorationSet;
	private context: ColoringContext;

	constructor(view: EditorView) {
		this.context = resolveColoringContext(view);
		this.decorations = this.context.delimiter
			? buildDecorations(view, this.context.delimiter)
			: Decoration.none;
	}

	update(update: ViewUpdate): void {
		const nextContext = resolveColoringContext(update.view);
		const contextChanged = nextContext.key !== this.context.key;
		this.context = nextContext;

		if (!this.context.delimiter) {
			this.decorations = Decoration.none;
			return;
		}

		if (contextChanged || update.docChanged || update.viewportChanged) {
			this.decorations = buildDecorations(update.view, this.context.delimiter);
		}
	}
}

export const rainbowDelimitedColumnsExtension = ViewPlugin.fromClass(RainbowDelimitedColumnsPlugin, {
	decorations: (value) => value.decorations,
});

function resolveColoringContext(view: EditorView): ColoringContext {
	const info = view.state.field(editorInfoField, false);
	const extension = info?.file?.extension?.toLowerCase() ?? "";

	if (extension === "tsv") {
		return { delimiter: "\t", key: "tsv:\t" };
	}

	if (extension === "csv") {
		const delimiter = detectCsvDelimiter(view);
		return { delimiter, key: `csv:${delimiter}` };
	}

	return { delimiter: null, key: "none" };
}

function detectCsvDelimiter(view: EditorView): string {
	const lines = getSampleLines(view);
	let bestDelimiter = ",";
	let bestScore = -1;

	for (const delimiter of CSV_DELIMITER_CANDIDATES) {
		let structuredLineCount = 0;
		let strongLineCount = 0;
		let totalDelimiters = 0;

		for (const line of lines) {
			const count = countDelimitersOutsideQuotes(line, delimiter);
			totalDelimiters += count;

			if (count > 0) {
				structuredLineCount += 1;
			}
			if (count > 1) {
				strongLineCount += 1;
			}
		}

		const score = strongLineCount * 100 + structuredLineCount * 10 + totalDelimiters;
		if (score > bestScore) {
			bestScore = score;
			bestDelimiter = delimiter;
		}
	}

	return bestDelimiter;
}

function getSampleLines(view: EditorView): string[] {
	const lines: string[] = [];
	const maxLineNumber = Math.min(view.state.doc.lines, MAX_DELIMITER_SAMPLE_LINES);

	for (let lineNumber = 1; lineNumber <= maxLineNumber; lineNumber += 1) {
		const lineText = view.state.doc.line(lineNumber).text;
		if (lineText.trim().length === 0) {
			continue;
		}

		lines.push(lineText);
		if (lines.length >= MAX_NON_EMPTY_SAMPLE_LINES) {
			break;
		}
	}

	return lines;
}

function countDelimitersOutsideQuotes(line: string, delimiter: string): number {
	let count = 0;
	let inQuotes = false;

	for (let index = 0; index < line.length; index += 1) {
		const char = line[index];
		if (char === "\"") {
			const isEscapedQuote = inQuotes && line[index + 1] === "\"";
			if (isEscapedQuote) {
				index += 1;
				continue;
			}
			inQuotes = !inQuotes;
			continue;
		}

		if (!inQuotes && char === delimiter) {
			count += 1;
		}
	}

	return count;
}

function buildDecorations(view: EditorView, delimiter: string): DecorationSet {
	const builder = new RangeSetBuilder<Decoration>();

	for (const { from, to } of view.visibleRanges) {
		let line = view.state.doc.lineAt(from);

		while (line.from <= to) {
			addLineDecorations(builder, line.from, line.text, delimiter);

			if (line.to >= to) {
				break;
			}

			line = view.state.doc.line(line.number + 1);
		}
	}

	return builder.finish();
}

function addLineDecorations(builder: RangeSetBuilder<Decoration>, lineStart: number, lineText: string, delimiter: string): void {
	const segments = parseDelimitedSegments(lineText, delimiter);

	for (const segment of segments) {
		if (segment.end <= segment.start) {
			continue;
		}

		const classIndex = segment.column % COLUMN_DECORATIONS.length;
		const decoration = COLUMN_DECORATIONS[classIndex];
		if (!decoration) {
			continue;
		}

		builder.add(lineStart + segment.start, lineStart + segment.end, decoration);
	}
}

function parseDelimitedSegments(line: string, delimiter: string): Segment[] {
	const segments: Segment[] = [];
	let inQuotes = false;
	let column = 0;
	let start = 0;

	for (let index = 0; index < line.length; index += 1) {
		const char = line[index];
		if (char === "\"") {
			const isEscapedQuote = inQuotes && line[index + 1] === "\"";
			if (isEscapedQuote) {
				index += 1;
				continue;
			}
			inQuotes = !inQuotes;
			continue;
		}

		if (!inQuotes && char === delimiter) {
			segments.push({ start, end: index, column });
			column += 1;
			start = index + 1;
		}
	}

	segments.push({ start, end: line.length, column });
	return segments;
}
