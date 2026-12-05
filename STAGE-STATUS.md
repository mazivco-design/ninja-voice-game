# Stage status – from Ziv's dashboard

Ziv rates stages, writes notes and turns stages off in the game's dashboard
(Tester player → 📋 Dashboard on the main screen). He taps "Copy for Claude" and pastes the text into a thread.

**When a dashboard paste arrives:**
1. Replace the "Latest report" section below with the pasted text (keep the date line).
2. Copy the `OFF:` list into `OFF_WORDS` in `js/config.js` – that turns the stages off on every device.
   (On Ziv's own devices the dashboard choice already applies, and it wins over `OFF_WORDS`.)
3. Bump `?v=` in `ninja-voice-game.html`, run the quick tests, and ask Ziv before pushing.

Read this file before working on stages: low ratings and notes say what Ziv wants improved.

## Latest report
(none yet)
