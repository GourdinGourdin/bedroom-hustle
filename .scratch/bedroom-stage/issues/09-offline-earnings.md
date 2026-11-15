# 09: Offline earnings

**What to build:** Closing the game or hiding the tab counts as being away. On return, agents are credited for the time away, capped at two hours; the gig the character was doing by hand does not progress. A "while you were away" summary shows how long the player was gone and what was earned.

**Blocked by:** 04, 08

**Status:** ready-for-agent

Spec: `.scratch/bedroom-stage/spec.md`

- [ ] Returning after time away credits agent income for the elapsed time
- [ ] Time away beyond two hours earns nothing extra
- [ ] The character's own gig is where it was left
- [ ] A hidden tab is treated exactly like a closed game
- [ ] The summary shows time away and money earned, and is skipped when nothing was earned
- [ ] Tests cover the cap and the agents-only rule through the rules module
