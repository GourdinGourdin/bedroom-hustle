# 04: Agents

**What to build:** The player buys agents for any unlocked gig. Each agent repeats that gig forever without the player; several agents on one gig each add output; each additional agent of a gig costs more than the last. The character still works one gig by hand alongside them, and tapping speeds up only his own bar. Total income per second from agents is shown.

**Blocked by:** 03

**Status:** done

Spec: `.scratch/bedroom-stage/spec.md`

- [x] An agent can be bought only for an unlocked gig
- [x] Each gig shows its agent count and the next agent's price, which rises with each purchase
- [x] Money rises with no player action once an agent is owned
- [x] Tapping does not affect agents
- [x] Income per second from agents is displayed and matches what is actually earned
- [x] Tests cover agent purchase, rising cost, passive income and the tapping rule through the rules module
