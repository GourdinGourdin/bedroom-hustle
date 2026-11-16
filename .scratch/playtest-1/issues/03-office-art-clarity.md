# 03: Office stage: a roomier, less blocky office

**What to build:** The author's verdict on the office: everything is too compact and too pixelated. Redraw the view at a finer grain (at least double the art resolution) and make the office larger, with aisles between desk rows so each employee, desk and monitor is a distinct thing. The floating count boards currently cover the people behind them; move the counts somewhere that hides nothing (for example small labels at the end of each row or on the floor zone). Equipment and funding items each get clear space of their own. Keep the retro pixel-art character, but legibility wins over chunkiness.

**Blocked by:** None (can start immediately)

**Status:** done

Source: the author's playtest of version two, 2026-11-16. Background: `.scratch/four-stages/spec.md`.

- [x] Employees are individually distinguishable, seated at desks with visible gaps between rows
- [x] Count labels do not cover any person or object
- [x] Every equipment and funding item can be named at a glance and is not hidden behind something else
- [x] No sprite overlaps another in a way that hides or clips it, nearly empty and fully bought with the visual cap reached
- [x] The office fills its view well at 1280x800 and at 375 wide
- [x] Before and after screenshots are compared by the session, and the after is clearly more legible

## Comments

### Done (session p1-03-office-art)

- **Grain:** the scene is now 544x448 art pixels (was 272x224), so one art pixel is about 1.5 screen pixels at 1280x800 instead of 3. People are redrawn at 16x26 with outlines, five haircuts (short, long, bun, curls, ponytail), skin and shirt variants, and an office chair; the founder has headphones and a hoodie. Windows, whiteboard, logo, TV, router, neon and ticker are built by code at the new grain; a 5x7 pixel font replaces the 3x5 one.
- **Layout:** the floor is 19x18 tiles. Five team zones on coloured rugs (2 rows of 3 desks, everyone facing the windows, lit screens visible), in two bands with a wide aisle between them; the visual cap is still 6 desks per team. The founder sits under the first window. Infrastructure has its own spots along the window wall (coffee bar, server rack, two GPU cabinets); the glass meeting room has the front-left corner; the ping-pong lounge and the IPO bell have the right-hand corner; plants, logo, neon and ticker each have their own spot.
- **Count labels:** the floating boards are gone. Each team has a small label (contract icon, full head count, progress bar) on the floor in front of its zone. The scene renders its objects and walls once per layout change and moves each label to the nearest spot where it overlaps nothing drawn and no other label, so labels never cover a person or object.
- **Checked** at 1280x800 and 375 wide, nearly empty (founder plus one employee) and fully bought (40/24/15/8/3 employees, all infrastructure, all funding incl. IPO). Before/after screenshots are in `.scratch/playtest-1/screenshots/03-office-*`.
- No shared files changed (`src/art/` untouched).
