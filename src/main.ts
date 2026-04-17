import { Plugin, TFile } from "obsidian";
import { GENERAL_TEXT_EXTENSIONS } from "./extensions/generalTextExtensions";
import { openFileAsTextInObsidian } from "./openAsText";
import { rainbowDelimitedColumnsExtension } from "./editor/rainbowDelimitedColumns";

const MARKDOWN_VIEW_TYPE = "markdown";

export default class TxtEditorPlugin extends Plugin {
	async onload(): Promise<void> {
		this.registerTextExtensionsSafely();
		this.registerEditorExtensionSafely();
		this.registerFileMenuAction();
		this.registerOpenActiveFileAsTextCommand();
	}

	private registerTextExtensionsSafely(): void {
		const uniqueExtensions = Array.from(
			new Set(
				GENERAL_TEXT_EXTENSIONS.map((extension) => extension.trim().toLowerCase()).filter(
					(extension) => extension.length > 0,
				),
			),
		);

		for (const extension of uniqueExtensions) {
			try {
				this.registerExtensions([extension], MARKDOWN_VIEW_TYPE);
			} catch (error) {
				console.warn(`[${this.manifest.id}] Skipping extension "${extension}"`, error);
			}
		}
	}

	private registerEditorExtensionSafely(): void {
		try {
			this.registerEditorExtension(rainbowDelimitedColumnsExtension);
		} catch (error) {
			console.error(`[${this.manifest.id}] Failed to register rainbow CSV/TSV extension`, error);
		}
	}

	private registerFileMenuAction(): void {
		this.registerEvent(
			this.app.workspace.on("file-menu", (menu, file, _source, leaf) => {
				if (!(file instanceof TFile)) {
					return;
				}

				menu.addItem((item) => {
					item
						.setTitle("Open as text in Obsidian")
						.setIcon("file-text")
						.onClick(() => {
							void openFileAsTextInObsidian(this.app, file, leaf);
						});
				});
			}),
		);
	}

	private registerOpenActiveFileAsTextCommand(): void {
		this.addCommand({
			id: "open-active-file-as-text",
			name: "Open active file as text in Obsidian",
			checkCallback: (checking) => {
				const activeFile = this.app.workspace.getActiveFile();
				if (!activeFile) {
					return false;
				}

				if (!checking) {
					void openFileAsTextInObsidian(this.app, activeFile);
				}

				return true;
			},
		});
	}
}
