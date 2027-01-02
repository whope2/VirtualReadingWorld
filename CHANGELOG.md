# Changelog

This project uses Semantic Versioning. Update `VERSION` and add an entry here before each cloud release.

## 0.1.42 - 2027-01-02

- Add private, persistent Custom reading scene photos with upload, replacement, and deletion controls; skip Custom during scene navigation when no photo is saved.
- Preserve Fireplace scene selection and add optional fireplace sound playback.
- Keep fireworks for holiday logins only while retaining a modest confetti celebration for regular logins.

## 0.1.41 - 2027-01-01

- Add Current Reads-to-TBR book transfer and clarify the Current Reads and Book Recommendations editor labels.
- Compact the status hint and character count into one row and improve recent-status menu save behavior.

## 0.1.40 - 2027-01-01

- Resize Forum and Chat uploads to fit the image data limit, and reject oversized payloads instead of truncating image data.
- Show a format icon on Current Reads tooltip cards and allow Admin to remove active ghost readers from the scene.

## 0.1.39 - 2026-12-31

- Add a separate private mailbox with unread scene notifications, replies, and two-day message retention.
- Acknowledge incoming mail from the scene notification and show retained mailbox messages in loopback-only Admin diagnostics.
- Expand Admin profile diagnostics with separate current-read, TBR, recommendation, and profile-info columns.
- Refine mailbox callout presentation and add a subtle reader attribution to the login and main app header.

## 0.1.38 - 2026-12-30

- Standardize book-card field typography and right-align title and author text when a cover is shown.

## 0.1.37 - 2026-12-28

- Fix case-insensitive login after leaving and wait for profile save/deactivation to complete.
- Keep lower page sections stacked reliably on iPad.
- Add compact chat icons for current books, TBR books, and recommendations in scene tooltips; place TBR and recommendation icons at the bottom-right of their book cards and include the book title in chat context.
- Show TBR page count and comment below the cover/title row at full tooltip width.

## 0.1.36 - 2026-12-27

- Transfer TBR book details into a selected current-read slot and improve the transfer controls on mobile.

## 0.1.34 - 2026-12-27

- Add persistent four-slot To Be Read books with title, author, cover, and reason fields.
- Add expandable TBR navigation in scene tooltips and a TBR section on public reader pages.

## 0.1.35 - 2026-12-27

- Add page counts to TBR books and preserve them through SQLite and public reader views.
- Add in-scene scene selection with auto-save, desktop drag navigation, and mobile swipe navigation.
- Preserve the Night scene when saving or reloading a reader profile.

## 0.1.33 - 2026-12-26

- Remove decorative quotation marks from reviews on personal pages.
- Shorten regular welcome celebrations while keeping full celebrations for finished books and holidays.
- Add book and reading observances to the holiday celebration list.

## 0.1.32 - 2026-12-25

- Keep recommendation order consistent across the editor, tooltip, and public reader pages, with visible ordering controls.
- Remove recommendations without a title when saving so empty drafts are not persisted or displayed.

## 0.1.31 - 2026-12-24

- Center the public reader identity on mobile and replace yearly goal bars with a circular progress indicator.
- Hide missing book covers on public reader pages and remove recommendation formats from stored and displayed data.

## 0.1.30 - 2026-12-24

- Add public reader pages with profile, current reads, and book recommendations.
- Match reader identities without regard to username casing and prevent new case-variant duplicate profiles.
- Keep recommendation covers at a fixed portrait size alongside book details, with reviews below.

## 0.1.29 - 2026-12-24

- Show saved book recommendations in private admin diagnostics and search recommendation details.
- Celebrate reader entry and return with fireworks, confetti, and holiday-aware greetings.

## 0.1.28 - 2026-12-23

- Added persistent book recommendations with page length, review, rating, and cover details, including copying information from current books.
- Improved recommendation editing and tooltip navigation, About me display, and mobile tooltip spacing.

## 0.1.27 - 2026-12-21

- Added a "Finished" button to mark reading sessions complete with celebratory fireworks and confetti animations.
- Integrated dynamic fireworks and confetti modules for enhanced reader engagement on session completion.

## 0.1.26 - 2026-12-20

- Record the most recent coarse device type and browser for each reader and show them in private admin diagnostics.
- Preserve existing reader data with an additive SQLite or PostgreSQL table; remove device details when a reader is permanently deleted.

## 0.1.25 - 2026-12-19

- Added a localhost-only admin diagnostics dashboard for reader profiles, book details, retained chat and Bulletin content, and available daily statistics.
- Added reader deactivation and confirmed permanent deletion with associated records; documented SSH-tunnel access and historical analytics limitations.

## 0.1.24 - 2026-12-18

- Expanded Reading status to 96 characters with a full-width, two-row field, live character count, and longer recent-status history.
- Added a Short bio character count, matched its font size to Reading status, and combined its About me label onto one line.
- Simplified empty book-slot labels and clarified Live Book Chat's two-day retention.

## 0.1.23 - 2026-12-13

- Added Holiday and Café reading scenes with a compact two-row selector and adjusted the Holiday image on phones.
- Improved selected scene button contrast and increased the profile reading-goal progress bar height.
- Hide reader tooltips when there are no book or About Me details to display.

## 0.1.22 - 2026-12-12

- Place joining readers away from other icons and status badges when possible, prioritizing icons in crowded scenes.
- Keep manual movement unrestricted after joining.

## 0.1.21 - 2026-12-11

- Added a chat action to other readers' status badges with the status included as conversation context.
- Kept open scene tooltips above overlapping reader status badges.

## 0.1.20 - 2026-12-06

- Added reading-goal progress bars to the profile editor and scene About Me popup.
- Kept the scene tooltip width consistent when it moves beside an avatar.

## 0.1.19 - 2026-12-04

- Revalidate cached profile and Bulletin responses to avoid repeatedly downloading unchanged data and images.

## 0.1.18 - 2026-12-04

- Reduced periodic scene refresh frequency from once per second to once every five seconds to lower network traffic.

## 0.1.17 - 2026-11-29

- Added a Reply action to Bulletin posts that opens Live Book Chat with the author selected and a short post excerpt shown as context.
- Updated the Live Book Chat placeholder to invite conversation with a fellow reader.
- Refined profile avatar controls and made tooltip width consistent while navigating books.

## 0.1.16 - 2026-11-28

- Added a labeled Daily Bulletin bell in the scene that opens the board at unread posts and clears each alert when its post is viewed.
- Persisted each reader's Bulletin read position so unread posts remain notified after leaving and rejoining, while viewed posts stay cleared.
- Added an avatar-only Update button and stopped showing an empty-bio placeholder in the About me popup.

## 0.1.15 - 2026-11-27

- Scene tooltips now open below a reader's icon when they would not fit above it, so they are no longer cut off near the top edge.

## 0.1.14 - 2026-11-26

- Added optional yearly books read and reading goal to About me.
- Improved About me updates and profile save error feedback.
- Send chat notifications only after a message is posted.

## 0.1.13 - 2026-11-26

- Added likes for book feeling notes, with live book and feeling like counts in the scene tooltip.
- Added tooltip navigation through titled book slots and refined tooltip labels and styling.
- Updated the main page tagline typography.

## 0.1.12 - 2026-11-20

- Let readers open their own About me popup from the scene tooltip.
- Removed quotation marks around the book feeling note.

## 0.1.11 - 2026-11-20

- Replaced the Between books slot with a fourth active book and a separate pause control.
- Added a per-book feeling one-liner to the scene tooltip.
- Added reader About me bios and links, with a tooltip popup for non-empty profiles.

## 0.1.9 - 2026-11-14

- Added optional book cover images to book slots and the scene profile popup.
- Enabled chat with ghost readers and readers who visited today, including those who have left.
- Updated the scene popup layout and book cover controls.

## 0.1.10 - 2026-11-15

- Refined the scene popup: progress remains visible with book covers, text-only book details use labeled right-aligned rows, and “Between books” appears without a redundant label.
- Improved book-cover controls by placing the wider Add/Update image button beside its label and the trash icon below/right of the preview.

## 0.1.8 - 2026-11-08

- Daily Bulletin now retains today's and yesterday's posts, purges older posts, and uses globally unique post IDs across days. Likes and deletes work for either retained day.
- Added persistent `bulletin_post_sequence` table (additive migration; no DB reset required).
- Added per-reader recent status history, retaining the three most recent previous status texts, with an input dropdown to select one for editing.
- Added `recent_statuses_json` profile column (additive migration; no DB reset required).

## 0.1.7 - 2026-10-24

- Reading progress now shows a read-only completion percentage (pages or audio time) next to the progress in the book editor and in the scene tooltip.
- Readers can like their own status message.
- Live Book Chat: a "To" dropdown lets a reader address any message to an active reader, someone who wrote to them, or anyone in today's chat (including readers who have left). The recipient stays selected between messages, receives the bell notification, and messages addressed to you get a highlight bar.
- No schema changes.

## 0.1.6 - 2026-10-18

- Live Book Chat: messages now show a `#id`, and each has a like heart with a count (placed next to the delete icon like the Forum). Admins can delete a message by id from the server: `DELETE /api/admin/chat/messages/:id` (localhost only).
- Reading status/mood in the scene now has a like heart and count; the count resets when the status text changes.
- Added `like_count` on `chat_messages` and `status_like_count` on `profiles` (additive schema changes, no DB reset required).
- Documented the Forum and Live Chat APIs in `docs/api.md`.

## 0.1.5 - 2026-10-11

- Added a Live Book Chat box (between Profile and Bulletin) with daily reset, one image per message, newest-first order, and author-only delete. A Chat button in another reader's expanded profile addresses the first message to them (sender -> recipient line with icons and the book), and the recipient gets a bell badge on their icon until they open or answer the chat. Observers do not see the chat.
- Added `chat_messages` and `chat_pings` tables (additive schema change, no DB reset required).
- Fixed a ghost reader staying greyed out with a restarting timer after updating status; any update from a ghost now reactivates them.
- Fixed ghost/idle time being counted as reading time in the statistics box and top-readers ranking.
- Bulletin Delete is now a trash icon with spacing from Like and a confirmation prompt.

## 0.1.4 - 2026-09-26

- Added a "ghost reading" presence state: when a reader leaves (Leave button, tab close, or 60 minutes of inactivity), they linger in the scene for up to 1 hour with a darkened icon/status badge and no reading-time or book-format badge, then are fully removed if they don't return.
- Reading minutes now accrue based on each reader's actual elapsed session time when they enter ghost mode, replacing the previous flat 60-minute assumption.
- Added `is_ghost` and `ghost_started_at` profile columns (additive schema change, no DB reset required).

## 0.1.3 - 2026-09-23

- Added a personal "Day streak" 🔥 stat to the statistics box, tracking consecutive daily logins per reader.
- Added `reader_streaks` table (additive schema change, no DB reset required).

## 0.1.2 - 2026-09-22

- Added a "Daily top readers" leaderboard (gold/silver/bronze) to the statistics box, tracking per-reader reading minutes for the day.
- Added `daily_reader_minutes` table (additive schema change, no DB reset required).

## 0.1.1 - 2026-09-12

- Fixed reading-status updates so the scene reflects a newly entered status after one update action.
- Documented local testing and manual cloud deployment steps.

## 0.1.0

- Initial Virtual Reading World release.