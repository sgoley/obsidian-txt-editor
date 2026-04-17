# Obsidian TXT Editor

Open and edit plain-text and source-code files in Obsidian using the same editor experience as markdown files.

Without this plugin, clicking many non-markdown files in the vault can open them in an external app (for example TextEdit on macOS). This plugin maps a broad set of text/code/config extensions to Obsidian's built-in `markdown` view so they open directly inside Obsidian.

## Features

- Opens many text/code/config file types in Obsidian instead of an external editor
- Includes broad extension support such as `.txt`, `.log`, `.csv`, `.tsv`, `.json`, `.yaml`, `.xml`, `.html`, `.css`, `.js`, `.ts`, `.py`, `.sh`, `.sql`, `.ini`, and many others
- Uses the native Obsidian markdown editor for viewing and editing
- Adds rainbow-style column coloring for `.csv` and `.tsv` files in the editor
- Auto-detects CSV delimiters (comma, semicolon, pipe, tab) while respecting quoted values
- Adds a File Explorer context action: **Open as text in Obsidian** (useful for uncommon or extensionless text files)
- Works on desktop and mobile (`isDesktopOnly: false`)

## Development

### Install dependencies

```bash
bun install
```

### Dev watch build

```bash
bun run dev
```

### Production build

```bash
bun run build
```

## Manual install for testing

Copy these files into:

`<Vault>/.obsidian/plugins/obsidian-txt-editor/`

- `main.js`
- `manifest.json`
- `styles.css` (optional)

Then reload Obsidian and enable **TXT Editor** in **Settings -> Community plugins**.
