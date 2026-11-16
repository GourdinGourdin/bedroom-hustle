# 07: Balance, names and polish across all four stages

**What to build:** The four stages are tuned as one game. A simulated playthrough against the real rules module, extended from the existing prototype, plays all four stages and reports when each milestone is reached; the stage balance tables are adjusted until each stage takes 10-20 minutes for a first playthrough (about an hour in all) with no wait longer than about two minutes. Every gig, skill, equipment and lifestyle name in every stage gets its final name in the game's satirical voice. A visual pass fixes inconsistencies between stages built separately (palette drift, icon style, spacing, labels). The Main session shows the author the timeline and names for approval.

**Blocked by:** 02, 03, 04, 05, 06

**Status:** done

Spec: `.scratch/four-stages/spec.md`

- [x] A simulated first playthrough reaches each stage goal in 10-20 minutes and the end screen in about an hour, with no gap between purchases longer than about two minutes; the timeline is recorded under an `## Answer` heading
- [x] Passive income carried between stages is included in the simulation
- [x] Every named thing in all four stages has a final satirical name in English
- [x] All four views and the panels use the same palette, icon style and spacing; differences found are fixed or listed
- [x] The rules tests pass unchanged; typecheck and build pass
- [x] The game is played in the browser through at least one stage change, at wide and narrow widths, with no console errors


## Answer

### Timeline (simulated first playthrough)

`node --experimental-strip-types` cannot load the rules module (it uses a TypeScript parameter property), so the simulator is bundled first:

```
npx rolldown prototype/economy/play-game.ts --file /tmp/sim.mjs --platform node && node /tmp/sim.mjs [--log] [--quick]
```

The simulated player works the best open gig by hand and taps twice a second, waits at least 2 s between purchases, buys a lifestyle item once it costs under 30 s of income, otherwise buys whatever pays back fastest provided it also reaches the stage goal sooner. Passive income comes from the real rules (`buyLifestyle` on a stage goal). The casino is ignored. Milestones only (`--log` lists all purchases); the second column is the wait before that purchase.

```
FOUR STAGES through the real rules (2 taps/s)

SCREEN (starts 00:00)
  00:18   00:18  First saved prompt #1: Summarise a PDF nobody read
  00:44   00:26  Comforts: Wallpaper that isn't the default
  02:20   00:37  Unlock: Rewrite an email to sound busy
  02:38   00:18  Software: Ad blocker (blocks the courses too)
  03:05   00:27  Comforts: Mug that says "CEO"
  05:48   00:29  Comforts: Headphones that cancel the flatmates
  06:12   00:21  Software: Wi-Fi that reaches the bed
  07:33   00:08  Unlock: Fix a formula, bill an hour
  08:20   00:23  Unlock: Write 200 product blurbs that say "elevate"
  08:43   00:19  Software: Code editor with a dark theme
  09:07   00:24  Software: The paid plan (the good model)
  09:31   00:24  Comforts: Ring light for client calls
  10:59   01:28  GOAL: Set up a real desk
  -> 10:59 in stage, 72 purchases, longest wait 01:28 ("GOAL: Set up a real desk"); leaves $126 and $174/s passive

ROOM (starts 10:59)
  11:02   00:02  Lifestyle: Gaming chair (it's ergonomic)
  11:04   00:02  First agent #1: Write a "thought leadership" post
  11:14   00:02  Unlock: Generate a logo, bill it as branding
  11:28   00:02  Equipment: RGB keyboard (it's faster)
  11:49   00:17  Lifestyle: Espresso machine (business expense)
  13:04   00:06  Equipment: Second monitor for dashboards
  13:23   00:08  Unlock: Give the corner shop a chatbot
  15:37   00:36  Equipment: Laptop with "AI" on the box
  16:14   00:32  Unlock: Rename a spreadsheet "AI pipeline"
  17:02   00:29  Lifestyle: Standing desk (used sitting)
  20:24   00:36  Equipment: GPU from a retired crypto bro
  21:22   00:44  Unlock: Ship a wrapper app, call it a platform
  22:56   00:46  Lifestyle: Plant that is still alive
  24:42   01:46  GOAL: Rent an office
  -> 13:42 in stage, 186 purchases, longest wait 01:46 ("GOAL: Rent an office"); leaves $8.4K and $21.5K/s passive

OFFICE (starts 24:42)
  25:12   00:30  Funding: Friends-and-family round (mostly Mum)
  25:15   00:03  First employee #1: Pilot project (stays a pilot forever)
  26:06   00:29  Unlock: Sell seats nobody logs into
  26:36   00:12  Infrastructure: Mesh Wi-Fi in every corner
  28:22   00:29  Funding: Seed round: a logo on the wall
  28:46   00:15  Infrastructure: Coffee bar with oat milk on tap
  30:24   00:34  Infrastructure: Server rack, mostly blinking lights
  30:54   00:14  Unlock: Custom integration, mostly glue code
  33:52   00:50  Unlock: Enterprise deal, 90-page security review
  34:16   00:24  Funding: Series A: a ping-pong table
  34:48   00:26  Infrastructure: Glass meeting room, always booked
  38:30   00:26  Infrastructure: GPU cluster that heats the office
  39:18   00:30  Funding: Series B: a neon sign that says DISRUPT
  40:13   00:46  Unlock: Government contract, due in 2031
  42:29   01:50  GOAL: IPO
  -> 17:47 in stage, 183 purchases, longest wait 01:50 ("GOAL: IPO"); leaves $900.9K and $38.8M/s passive

WORLD (starts 42:29)
  42:39   00:10  Landmarks: Glass headquarters with a lobby waterfall
  42:41   00:02  First office #1: North America
  43:01   00:10  Unlock: Europe
  43:16   00:08  Infrastructure: Data centre in Iceland
  46:02   00:25  Infrastructure: Undersea cables of your own
  47:01   00:19  Unlock: Asia-Pacific
  47:38   00:32  Landmarks: Campus with a slide
  51:49   01:04  Infrastructure: Satellite constellation for the Wi-Fi
  53:21   00:52  Unlock: Latin America
  55:45   00:30  Landmarks: Superyacht with a helipad
  56:29   00:32  Infrastructure: Nuclear plant for the chatbot
  58:12   00:17  Unlock: Middle East & Africa
  59:04   00:39  Landmarks: Private island (for thinking)
  60:26   01:22  GOAL: Too big to regulate
  -> 17:57 in stage, 166 purchases, longest wait 01:22 ("GOAL: Too big to regulate"); leaves $10.0B and $38.8M/s passive

  60:26  GAME COMPLETE

  0 taps/s: 64:57 total (12:21 / 14:40 / 19:08 / 18:47), longest wait 02:04
  1 taps/s: 62:36 total (11:33 / 14:09 / 18:31 / 18:22), longest wait 02:00
  4 taps/s: 56:20 total (10:07 / 12:56 / 16:23 / 16:54), longest wait 01:49
```

Summary: Screen 11:00, Room 13:40, Office 17:50, World 18:00; **about 60 minutes** in all (57-65 min from 4 to 0 taps a second). The longest wait between purchases is the final save for each stage goal: 1:22-1:50 at 2 taps a second, at most 2:04 with no tapping at all.

Balance changes, all in the stages' own `balance.ts`:

- **Screen**: unlock, automation, course, software and comfort prices ×1.5 (payouts unchanged); the last two microtasks compressed (blurbs $1.2K unlock, $80 per 14 s; landing page $1.8K, $160 per 18 s) and the paid plan $3.8K; goal "Set up a real desk" $12K → $18K.
- **Room**: version one's numbers ×5 (prices and payouts), so the $130-170/s the Screen leaves behind no longer buys the first half of the room instantly; rig $700K; goal "Rent an office" $1M → $3M.
- **Office**: ×20 (prices and payouts), so the Room's ~$21K/s passive is a head start rather than the whole income; goal "IPO" $300M → $6B.
- **World**: ×20; last market (Middle East & Africa) $60B unlock, reactor $120B, private island $400B; final goal "Too big to regulate" $150B → $800B.
- Each stage's scale is now 100-300× the one before it, so passive income carried over gives a quick start (a few early purchases in seconds) without making the new stage's gigs pointless.

Known: the simulated (goal-driven) player skips the Screen's last microtask "Build a landing page with a waitlist" and the Room's "Liquid-cooled rig that heats the room", because neither pays back before that stage's goal. A player who lingers buys them; everything else in every stage is bought on the way.

### Final names

Kept the ones that already worked; renamed the flat ones (most Screen items, the World programmes and infrastructure, a few lifestyle items); dropped leading "A"/"An" so every list reads the same way. Stage goals unchanged. World markets keep plain region names: they label regions on the map.

**Screen** (Microtasks · Prompts · Courses · Software · Comforts)

- Microtasks: Summarise a PDF nobody read; Rewrite an email to sound busy; Fix a formula, bill an hour; Write 200 product blurbs that say "elevate"; Build a landing page with a waitlist
- Courses: Free prompting course (upsell inside); Hustle masterclass from a guy with a Lambo; Spreadsheet bootcamp, certificate included
- Software: Ad blocker (blocks the courses too); Wi-Fi that reaches the bed; Code editor with a dark theme; The paid plan (the good model)
- Comforts: Wallpaper that isn't the default; Mug that says "CEO"; Headphones that cancel the flatmates; Ring light for client calls; Set up a real desk

**Room** (Gigs · Agents · Skills · Equipment · Lifestyle)

- Gigs: Write a "thought leadership" post; Generate a logo, bill it as branding; Give the corner shop a chatbot; Rename a spreadsheet "AI pipeline"; Ship a wrapper app, call it a platform
- Skills: Prompt whispering; Vibe coding; Personal brand
- Equipment: RGB keyboard (it's faster); Second monitor for dashboards; Laptop with "AI" on the box; GPU from a retired crypto bro; Liquid-cooled rig that heats the room
- Lifestyle: Gaming chair (it's ergonomic); Espresso machine (business expense); Standing desk (used sitting); Plant that is still alive; Rent an office

**Office** (Contracts · Employees · Capabilities · Infrastructure · Funding)

- Contracts: Pilot project (stays a pilot forever); Sell seats nobody logs into; Custom integration, mostly glue code; Enterprise deal, 90-page security review; Government contract, due in 2031
- Capabilities: Sales playbook (always be closing); Founder brand on social media; Engineering culture (free pizza); Compliance binder nobody reads
- Infrastructure: Mesh Wi-Fi in every corner; Coffee bar with oat milk on tap; Server rack, mostly blinking lights; Glass meeting room, always booked; GPU cluster that heats the office
- Funding: Friends-and-family round (mostly Mum); Seed round: a logo on the wall; Series A: a ping-pong table; Series B: a neon sign that says DISRUPT; IPO

**World** (Markets · Offices · Programmes · Infrastructure · Landmarks)

- Markets: North America; Europe; Asia-Pacific; Latin America; Middle East & Africa
- Programmes: Pitch deck in 40 languages; Partner ecosystem of resellers; Brand ambassadors with ring lights; Policy outreach (lobbying, but nicer)
- Infrastructure: Data centre in Iceland; Undersea cables of your own; Satellite constellation for the Wi-Fi; Nuclear plant for the chatbot
- Landmarks: Glass headquarters with a lobby waterfall; Campus with a slide; Superyacht with a helipad; Private island (for thinking); Too big to regulate

Label change: the Room's automation verb is "Deploy" (agents are deployed, not hired; the Office still hires).

### Polish

- **Casino at 1280x800**: the window now gets the desktop's whole height (it may cover the dock), its body scrolls with the title bar and frame kept in view, a short-screen layout (max-height 880px) trims the marquee, felt padding and fine print so blackjack fits, and on roulette the bet controls stick to the window's foot. At 375 wide it scrolls inside the window (no sticky controls there, the window is too short).
- **World at 1280x800**: the map scales to fill the view exactly (new `wholeSteps={false}` option on `PixelScene`, default unchanged) and the sea and graticule run past the map's edges, so there is no letterbox; the gilt frame around the map was dropped.
- **Top bar at 375**: two rows. Stage name, money and menu on the first; the stage goal with its name, price and progress gets the whole second row. The page no longer scrolls sideways at 375 (it was 414 wide).
- **Consistency**: skill rows listed every affected gig by full name, which with the longer names ran to five lines; they now say "every contract" (or the stage's word) or show the affected gigs' icons with names in the tooltip. Screen counts used "x12" where the panel and other stages use "×12"; fixed. Checked: every CSS colour and sprite ink comes from the palette; every gig, skill, equipment and lifestyle item in all four stages has its own icon (none falls back to the generic one); spacing comes from the shared tokens.
- Not changed, listed: the Office view is a light room while the other three are dark; that is the office's look, not drift. The Room's and Office's isometric scenes and the Screen's flat desktop scale by whole steps and keep thin margins at some sizes.

### Browser check

Dev server on 5197. Played Screen → Room through the real buy button and transition at 1280x800. Visited every stage with a prepared save at 1280x800 and 375x812, casino open on both games. No console errors. Typecheck, 302 tests and build pass.
