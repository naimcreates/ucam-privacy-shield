# UCAM Privacy Shield v2.0.0 (Unofficial)
MIT-licensed, local-only Chromium extension for UIU UCAM Student Home. Hides the whole academic card (Transcript CGPA and Completed Credit) and Result Summary chart. Other dashboard elements are untouched when both regions are identified. Unknown layouts trigger a fail-closed full dashboard lock, not a claim of selective masking. No data collection, no network calls, no password protection, no server changes. Not affiliated with UIU. Separate transcript/result pages are not protected.

## Install
1. Remove earlier versions at brave://extensions (or chrome://extensions / edge://extensions).
2. Extract ZIP, enable Developer mode, Load unpacked, select the folder containing manifest.json.
3. Reload UCAM Student Home. Click extension icon to check status. Reveal for 30 seconds only in private; switch tabs or reload to hide again.

## Implementation
Manifest V3, document-start CSS, DOM mutation observer attached to Document, text-based common-container masking; no numeric parsing. A late chart can unlock the dashboard when detected. No additional permissions. If the safety lock remains, please share the popup status and relevant redacted DOM markup from DevTools (never passwords or session cookies). 

Tested on simulated UCAM layouts, not the authenticated live UCAM site. Browser devtools or disabling the extension can expose values; this is only visual privacy.
