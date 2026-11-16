# 11: Clean-up and final check

**What to build:** The release is made whole. The old drawing library and the pixel-art module are removed now that no stage uses them, along with pixel fonts and any dead code and unused dependencies. Then the whole game is checked as a player would see it, and what is found is fixed: one consistent look across all six stages and every panel, readable text and tap targets at phone width, stage transitions, the end screen, the light quality mode on every 3D stage, reduced motion, and no console errors anywhere. The temporary side-panel controls from ticket 02 are gone wherever a stage has its own control.

**Blocked by:** 09, 10

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 71–74, 80–83)

- [ ] PixiJS, the pixel-art module and the pixel fonts are removed; typecheck, tests and build pass
- [ ] Every stage is opened in the browser nearly empty and fully bought, at 1280×800 and phone width, in full and light modes; problems found are fixed or listed
- [ ] Each signature mechanic is triggered once in the browser and works with its proper control
- [ ] Each stage change and the end of a run are played through once in the browser
- [ ] The built game's download size is reported, and anything unusually heavy is noted
- [ ] The report lists what was checked, what was fixed and what remains
