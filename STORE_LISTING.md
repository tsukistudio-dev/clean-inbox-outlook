# Edge Add-ons submission - Clean Inbox for Gmail 3.5.4

## Package
- Upload: `clean-inbox-outlook-3.5.4.zip` (GitHub release asset, same bytes)
- Manifest V3, permissions: `storage`, host `https://mail.google.com/*`
- Icons 16 / 48 / 128 included

## Listing text

**Name:** Clean Inbox for Gmail

**Short description (max 132 chars):**
A New Outlook-style inbox for Gmail: folder pane, reading pane, command ribbon and a full compose workspace.

**Detailed description:**
Clean Inbox turns Gmail into a New Outlook-style client without moving your mail anywhere. Gmail stays the engine; the extension rebuilds the interface around it.

- Three-pane layout: folder pane, message list and reading pane, sized like Outlook (216 / 360 / rest) and draggable, with your widths remembered.
- Command ribbon with Home, View and Help tabs, grouped commands, and Expanded, Simplified or Collapsed modes.
- Message list with sender avatars, three-line rows, date groups (Today, Yesterday, This week...) and Compact, Standard or Comfortable density.
- Reading pane with a clean empty state and Outlook-style Reply / Reply all / Forward actions.
- Compose in the reading pane with a contextual Message / Insert / Options ribbon: font family and size, bold, italic, underline, colour, highlight, alignment, lists, indent, signature and attachments.
- Light and dark themes, adjustable interface font size, and a settings panel for all of it.

Nothing is uploaded and nothing is tracked: the extension only restyles the Gmail page in your browser and stores your preferences locally.

**Category:** Productivity
**Search terms:** gmail, outlook, inbox, email client, reading pane, dark mode, productivity

**Homepage:** https://github.com/tsukistudio-dev/clean-inbox-outlook
**Support:** https://github.com/tsukistudio-dev/clean-inbox-outlook/issues
**Privacy policy:** https://github.com/tsukistudio-dev/clean-inbox-outlook/blob/main/PRIVACY.md

## Permission justification (for the review form)

- `storage`: saves the user's display preferences (theme, pane widths, density, ribbon mode, compose fonts) in local extension storage. No data leaves the device.
- `https://mail.google.com/*`: the extension modifies the Gmail interface, so it runs only on Gmail pages. It requests no other host.

## Screenshots (1280x800, private data blurred)
1. `store-shot-1-inbox.png` - inbox with reading pane (light)
2. `store-shot-2-dark.png` - dark theme with an HTML message open
3. `store-shot-3-settings.png` - settings panel

## Open questions before upload
- Update the existing "Clean Inbox for Gmail" listing (currently 2.x on the store) with this Outlook-style build, or publish it as a separate listing? Same product name, completely different UI.
- Microsoft Partner Center account for Edge Add-ons: confirm which account to sign in with.
- Not yet captured: a compose screenshot (blocked until the recipient field renders correctly), a promo tile 300x300 and a small promo image 440x280 (optional).
