import { App, TFile, WorkspaceLeaf } from "obsidian";

const MARKDOWN_VIEW_TYPE = "markdown";

export async function openFileAsTextInObsidian(app: App, file: TFile, preferredLeaf?: WorkspaceLeaf): Promise<void> {
	const targetLeaf = preferredLeaf ?? app.workspace.getMostRecentLeaf() ?? app.workspace.getLeaf(true);

	await targetLeaf.setViewState({
		type: MARKDOWN_VIEW_TYPE,
		active: true,
		state: { file: file.path },
	});

	await app.workspace.revealLeaf(targetLeaf);
}
