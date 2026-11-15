# 06: Equipment ladder

**What to build:** The player buys named equipment one item at a time, in order. Each item raises the speed of gigs for the character and for agents, and appears in the room as a placeholder shape.

**Blocked by:** 04

**Status:** ready-for-agent

Spec: `.scratch/bedroom-stage/spec.md`

- [ ] Only the next item on the ladder can be bought; later items are shown but locked
- [ ] Each purchase shortens gig duration for the character and for agents
- [ ] Each owned item is visible in the scene
- [ ] Displayed durations and income per second update after a purchase
- [ ] Tests cover ladder order and the speed effect through the rules module
