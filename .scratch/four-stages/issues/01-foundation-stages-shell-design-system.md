# 01: Foundation: stage engine, shell and design system

**What to build:** The base every other ticket builds on. After this ticket the game plays through all four stages end to end with placeholder views: the rules module holds an ordered list of stage balances, buying a stage goal moves the player to the next stage with money and passive income carried over, and the save handles it. The UI is rebuilt as the shell from the spec (top bar, stage view, tabbed side panel beside the view on wide screens and below it on narrow ones) in the new pixel-art design system (palette, bundled pixel font, framed panels and buttons, feedback on earning and buying, stage transition). The code is laid out so stages can be built in parallel: a stage registry, one folder per stage (Screen, Room, Office, World) each with a working placeholder balance, view and icons, and a casino folder with a placeholder window behind its fixed entry point. Version one's bedroom content and scene move into the Room stage's folder unchanged in substance.

**Blocked by:** None (can start immediately)

**Status:** done

Spec: `.scratch/four-stages/spec.md`

- [x] A new game starts on the Screen stage and can be played through Screen, Room, Office and World to the end screen, with placeholder content and views
- [x] Buying a stage goal subtracts its price, keeps the remaining money, adds the finished stage's automation income to passive income, resets stage state and shows a transition
- [x] Passive income is paid by advance and by offline credit, counts in money earned and shows in income per second
- [x] The rules module has an action that applies a casino result without taking money below zero, with casino net tracked as its own stat
- [x] The save round-trips mid-stage and across a stage change; a version-one save gives a clean new game
- [x] The top bar shows money, income per second, stage name and progress to the stage goal
- [x] The side panel has tabs for Gigs, Automation, Upgrades and Lifestyle using the stage's labels, with a marker on tabs holding something affordable
- [x] At wide widths the panel sits beside the view; at narrow widths it sits below; neither layout scrolls the page sideways
- [x] Palette, spacing, frames and fonts are defined once as tokens and used by every component; the pixel font is bundled, not fetched at runtime
- [x] Gig completion shows a floating +$; buttons have a press state; reduced motion is honoured
- [x] Each stage folder and the casino folder has a README-free, obvious entry point; a short note in the ticket's Comments lists the exact files a stage ticket and the casino ticket are expected to edit and the interfaces they must keep
- [x] Rules tests use a small fixed two-stage balance and pass; typecheck and build pass

## Comments

### Foundation hand-over: who edits what (copy into the stage and casino briefs)

**Layout**

```
src/rules/rules.ts          shared: the engine (GameBalance = ordered StageBalance list)
src/stages/types.ts         shared: StageViewProps, StageDefinition, StageIcons
src/stages/registry.ts      shared: stage id -> definition; itemIcon() fallback
src/stages/gameBalance.ts   shared: imports each stage's balance.ts (data only, for simulations)
src/stages/stages.test.ts   shared: invariants every stage table must pass; every sprite is 16x16
src/art/                    shared: palette, sprites, iso helper, PixelScene, PixelIcon, generic icons
src/ui/kit/                 shared: design-system components (Panel, Button, Window, ProgressBar)
src/ui/                     shared: the shell (top bar, side panel, overlays, feedback, tokens)
src/stages/<stage>/         one folder per stage: screen, room, office, world
src/casino/                 the casino
```

**A stage ticket (02 Screen, 04 Room, 05 Office, 06 World) edits only `src/stages/<stage>/`:**

- `balance.ts`: the stage's `StageBalance` (numbers, names, `labels`, `tagline`). The `id` must stay (`screen`, `room`, `office`, `world`). The shared test requires five gigs (first free, each slower, better paid and dearer to unlock), skills that affect only the stage's own gigs, a rising equipment ladder, a rising lifestyle ladder whose last item is the stage goal, unique item ids and non-empty labels. Goals fixed by the spec: Screen "Set up a real desk", Room "Rent an office", Office "IPO".
- `icons.ts`: `emblem` (16x16) and `icons: StageIcons`, a record from item id (gig, skill, equipment, lifestyle) to a 16x16 `PixelSprite`. Missing ids fall back to a generic icon. Every sprite must be exactly 16 rows of 16 characters (tested).
- `View.tsx`: the view component, `(props: StageViewProps) => JSX`. It fills its box (`position: absolute; inset: 0` parent). It may hold animation state but never game state.
- `index.ts`: exports the `StageDefinition` (`{ id, balance, View, icons, emblem, accent }`). Keep the export name (`screenStage`, `roomStage`, `officeStage`, `worldStage`).
- Any new files in the folder: scene code (`scene.ts`), sprite data (`sprites.ts`), a stylesheet (`<stage>.css`, imported by the View; prefix classes with the stage id). The Room folder also has `RoomScene.tsx` (version one's vector scene, to be replaced).

**The casino ticket (03) edits only `src/casino/`:**

- `CasinoWindow.tsx` keeps its export and props exactly: `CasinoWindowProps { money: number; onResult(amount: number): void; onClose(): void; reducedMotion: boolean }`. `onResult` gets the signed amount won or lost for one finished game; the Screen view turns it into `act({ type: "casinoResult", amount })`. Render the body inside the kit's `<Window title="Casino" icon={CARDS_ICON} onClose={onClose}>` so it matches the desktop.
- `index.ts` keeps exporting `CasinoWindow` and `CasinoWindowProps`.
- New files: `blackjack.ts`, `roulette.ts` (pure, randomness passed in), `*.test.ts` beside them (Vitest picks up `src/**/*.test.ts`), sprites, `casino.css` (prefix classes `casino-`).
- The Screen stage only imports `CasinoWindow` from `src/casino`; neither ticket edits the other's folder.

**Interfaces a stage or casino ticket must keep (and may read freely):**

- `StageViewProps` (`src/stages/types.ts`): `view: GameView` (everything the player sees: `currentGig` with `progress` 0-1; `gigs[]` with `unlocked`, `working`, `progress`, `agentCount` = automation owned for that gig, `agentProgress`, `agentIncomePerSecond`; `equipment[]`/`lifestyle[]` with `owned`; `skills[]` with `level`; `money`; `stage.labels`; `stats` incl. `casinoNet`), `act(action)` (`{ type: "tap" }`, `{ type: "startGig", gigId }`, `{ type: "casinoResult", amount }`, any other `Action`), `reducedMotion: boolean`.
- Art helpers (`src/art`, import from `"../../art"`): `PALETTE` / `paletteColor(key)` / `PaletteKey`; `PixelSprite` (rows of characters + optional legend; `DEFAULT_LEGEND`: `.` transparent, `0`-`6` inks dark to light, `7`-`9` paper, letters are hues: g/G green, y/Y/o/O/u gold, r/R/q/Q red, b/B/c/C/n blue, v/V violet, p/P pink, s/S/k skin, w/W/d/t wood); `spriteTexture(sprite)` (PixiJS texture, nearest-neighbour), `makeSprite(sprite, x, y)` (PixiJS Sprite), `spriteDataUrl`, `mirrorSprite`, `recolorSprite`; `createIso(tileWidth, origin)` with `toScreen`, `depth`, `tile`, `box`; `PixelScene` (`width`/`height` in art pixels, `data`, module-level `setup(ctx) => update(data, frame)`, `fit: "contain" | "cover"`, `background`), scaling by whole steps with nearest-neighbour; `PixelIcon` (sprite as a crisp `<img>`, `scale` 1-5); shared icons `COIN_ICON`, `GIG_ICON`, `AGENT_ICON`, `SKILL_ICON`, `EQUIPMENT_ICON`, `LIFESTYLE_ICON`, `GOAL_ICON`, `LOCK_ICON`, `INCOME_ICON`, `CARDS_ICON`.
- Kit (`src/ui/kit`, import from `"../../ui/kit"`): `Panel` (`title`, `icon`, `aside`, `tone: raised | inset | gold`), `Button` (`variant: buy | primary | plain | danger`, `size: sm | md | lg`, `icon`; press state and click flash built in), `Window` (`title`, `icon`, `onClose`, `active`), `ProgressBar` (`value`, `tone: green | gold | blue`, `segments`, `size`, `label`), `useJustBecameTrue`, `useReducedMotion`, and the money formatters (`formatMoney`, `formatIncome`, `formatPayout`, `formatDuration`, `formatSignedMoney`). CSS tokens: `--c-<palette key>`, `--s1`..`--s6`, `--px`, `--font-num` (Jersey 10: numbers, prices, headings), `--font-pixel` (Pixelify Sans: names, text), `--font-caps` (Silkscreen: tiny caps labels), the `.frame` / `.frame-inset` / `.frame-gold` classes.

**What the shell already does, so stages need not:** top bar (money, income per second incl. passive, stage name and pips, stage goal progress), the four tabs with stage labels, markers and every buy button and icon slot, floating "+$" on hand-gig completion (at the last tap, else the view's centre), button press and affordable flash, the stage transition, end screen (shows casino net), away dialog, save/load, reduced motion (CSS media query plus the `reducedMotion` prop).

**Shared changes:** if a stage or casino ticket needs a shared file changed, make the smallest change and list it in its report; the Main session merges those by hand.

### Notes from the foundation

- The rules keep the engine's names (agent, `buyAgent`, `agentCount`); the player sees each stage's `labels`.
- New rules state: `stageIndex`, `stage` (per-stage state, reset on advancing), `passiveIncomePerSecond`, `gameComplete`, `handGigsCompleted`, `casinoNet`. Save version 2; version-one saves give a new game.
- Placeholder balances for Screen, Office and World are rough (Screen goal $12K, Office $300M, World $150B). Pacing is ticket 07's job; `prototype/economy/` no longer runs against the new balance shape (left for ticket 07).
- The Room stage keeps version one's numbers; its goal is renamed "Rent an office" (the `coworking` item id became `office`, and `RoomScene.tsx` draws it under that id).
- Pixelify Sans' "5" reads as "S", so numbers use Jersey 10. All three fonts are `@fontsource` packages bundled by Vite.
