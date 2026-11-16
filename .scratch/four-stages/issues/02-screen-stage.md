# 02: Screen stage: desktop view and Claude window

**What to build:** The Screen stage becomes real. The view is the character's computer desktop in pixel art: wallpaper, a taskbar, desktop icons, and windows. Gigs are worked in a Claude app window that shows a prompt being typed and an answer arriving as the gig progresses; tapping the window speeds it up. A Casino icon on the desktop opens the casino window (imported from the casino folder's fixed entry point; this ticket does not build the casino). The stage gets its own balance table: five microtask gigs, saved prompts as automation, online courses as skills, software as equipment, and a lifestyle ladder ending in the stage goal "Set up a real desk", each with a pixel icon. Claude appears by name only, with original pixel art: no Anthropic logo and no copy of the real interface.

**Blocked by:** 01

**Status:** ready-for-agent

Spec: `.scratch/four-stages/spec.md`

- [ ] The view reads as a computer desktop: wallpaper, taskbar, icons, at least the Claude window
- [ ] The Claude window shows the current gig as a typed prompt and an answer that fills in with gig progress, and resets on completion
- [ ] Tapping or clicking the Claude window speeds up the current gig
- [ ] A Casino desktop icon opens and closes the casino window; gigs keep running while it is open
- [ ] Automation, equipment and lifestyle purchases are visible on the desktop (for example new icons, widgets, wallpaper, window chrome)
- [ ] The stage's balance table has five gigs, automation, skills, an equipment ladder and a lifestyle ladder ending in "Set up a real desk", all with labels and icons
- [ ] The view is crisp pixel art at wide and narrow widths, checked in the browser
- [ ] Only the Screen stage's folder is changed, apart from any small shared change listed in the report
