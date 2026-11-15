# 08: Save, load and reset

**What to build:** The game saves automatically in the browser and restores when the player returns. Saves carry a version number; a save from an unknown or incompatible version is discarded and a new game starts. A "reset my save" button wipes progress after a confirmation.

**Blocked by:** 02

**Status:** ready-for-agent

Spec: `.scratch/bedroom-stage/spec.md`

- [ ] Closing and reopening the game restores money and everything owned
- [ ] Saving needs no player action
- [ ] An incompatible or corrupt save results in a clean new game, never a broken screen
- [ ] Reset asks for confirmation, then starts a new game
- [ ] Tests cover save round-tripping and version mismatch through the rules module
