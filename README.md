# clipboard-url-normalizer

Firefox extension that normalizes URLs copied to clipboard: decodes percent-encoded characters and re-encodes spaces as `%20`, without touching structural or non-ASCII characters.

## Why

Firefox's `browser.urlbar.decodeURLsOnCopy` setting forces a choice:

- `false` (default) — keeps spaces as `%20` but also percent-encodes everything, including non-ASCII characters like kanji
- `true` — preserves non-ASCII characters as-is, but converts `%20` back to literal spaces

There's no built-in option to get both. This extension monitors the clipboard and normalizes any copied URL regardless of which setting is active:

1. If the URL contains percent-encoded sequences (`%XX`), it decodes them first via `decodeURI()` — which preserves structural characters like `%2F`, `%23`, `%3F`, etc.
2. Then re-encodes any spaces as `%20`.

The result is always a clean URL with readable non-ASCII characters and properly encoded spaces.

## Install

### From Firefox Add-ons (recommended)

[https://addons.mozilla.org/en-US/firefox/addon/clipboard-url-normalizer/](https://addons.mozilla.org/en-US/firefox/addon/clipboard-url-normalizer/)

### From source (temporary, resets on browser restart)
```bash
git clone https://github.com/Jefik37/clipboard-url-normalizer.git
```

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on…**
3. Select the `manifest.json` file inside the cloned folder

The extension stays active until Firefox restarts.

### From source (permanent, via XPI)
```bash
git clone https://github.com/Jefik37/clipboard-url-normalizer.git
cd clipboard-url-normalizer
zip -r -FS ../clipboard-url-normalizer.xpi * --exclude '*.git*' 'README.md'
```

Then in Firefox:

1. Go to `about:addons`
2. Click the gear icon ⚙ → **Install Add-on From File…**
3. Select the `.xpi` file

> **Note:** Firefox blocks unsigned extensions by default. This method works on Firefox Developer Edition or Nightly. On standard Firefox, use the temporary method above or install from the Add-ons site.

## Permissions

- `clipboardRead` — to detect when a URL is copied
- `clipboardWrite` — to replace spaces with `%20`

No network access, no storage, no interaction with page content.
