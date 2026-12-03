# Clean Inbox for Gmail (New Outlook style) by Tsuki Studio

Early build 3.1.0. Independent extension, not affiliated with Microsoft or Google. Original code and assets.

## Install (unpacked)
1. Download and unzip the release asset `clean-inbox-outlook-3.1.0-ui.zip`.
2. Chrome or Edge: open `chrome://extensions` or `edge://extensions`, turn on Developer mode, click "Load unpacked", pick the unzipped folder.
3. Open Gmail.

## Status
Tested: a synthetic Gmail-like page in Chrome 157 (layout, ribbon clicks, theme, density, folder pane toggle, date grouping, compose font defaults, settings persistence). On real Gmail, one test email sent to the test account kept the inline font style (Calibri 11 pt) end to end.
Not tested: the extension rendering on real Gmail, Edge, Outlook as a recipient, reply and forward, multiple accounts.
Not built: reading pane layout, Quick steps, Sweep, Pin, rules, categories, signatures, tables, Workspace panes.

Permissions: `storage` and `https://mail.google.com/*` only. No network calls, no analytics.
