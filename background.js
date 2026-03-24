// Clipboard URL Normalizer - background.js
//
// Polls clipboard every 300ms and normalizes URLs:
//   - If the URL contains percent-encoded sequences (%XX), decodes them first
//     via decodeURI() (preserves structural chars like ?#&=), then re-encodes
//     spaces as %20.
//   - If the URL only has raw spaces (already decoded), encodes them as %20.
//
// This covers both Firefox behaviors:
//   browser.urlbar.decodeURLsOnCopy = false (default) -> URL has %XX chars
//   browser.urlbar.decodeURLsOnCopy = true            -> URL has raw spaces
//
// Requires in manifest.json:
//   "permissions": ["clipboardRead", "clipboardWrite"]

const POLL_INTERVAL_MS = 300;
let lastClipboard = "";

function looksLikeUrl(text) {
  return /^(https?|ftp):\/\/\S/i.test(text);
}

function hasPercentEncoded(text) {
  return /%[0-9A-Fa-f]{2}/.test(text);
}

function normalizeUrl(url) {
  let result = url;

  // Step 1: decode percent-encoded chars if present
  // decodeURI() is intentionally used instead of decodeURIComponent() so
  // that structural characters (%2F, %3F, %23, %26, %3D, etc.) are preserved.
  if (hasPercentEncoded(result)) {
    try {
      result = decodeURI(result);
    } catch {
      // malformed URI sequence — leave as-is and still try step 2
    }
  }

  // Step 2: encode any spaces as %20
  if (result.includes(" ")) {
    result = result.replace(/ /g, "%20");
  }

  return result;
}

async function poll() {
  let current;

  try {
    current = await navigator.clipboard.readText();
  } catch {
    // Clipboard unavailable: window not focused, permission denied, etc.
    return;
  }

  if (current === lastClipboard) return;

  if (looksLikeUrl(current)) {
    const normalized = normalizeUrl(current);

    if (normalized !== current) {
      try {
        await navigator.clipboard.writeText(normalized);
        lastClipboard = normalized;
      } catch {
        lastClipboard = current; // write failed, avoid loop
      }
    } else {
      lastClipboard = current;
    }
  } else {
    lastClipboard = current;
  }
}

setInterval(poll, POLL_INTERVAL_MS);
