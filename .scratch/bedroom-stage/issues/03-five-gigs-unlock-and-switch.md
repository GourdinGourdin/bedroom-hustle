# 03: Five gigs: unlock and switch

**What to build:** The player sees all five gig types with payout and duration. Locked gigs show their unlock price; a one-off purchase unlocks one. The character works only one gig at a time and the player can switch him to any unlocked gig. Purchases the player cannot afford are visibly disabled.

**Blocked by:** 02

**Status:** ready-for-agent

Spec: `.scratch/bedroom-stage/spec.md`

- [ ] Five gigs are listed, each slower and better paid than the one before
- [ ] A locked gig shows its price and cannot be started
- [ ] Unlocking deducts the price once and makes the gig startable
- [ ] Unaffordable purchases are disabled
- [ ] Switching gigs stops the current one and starts the chosen one; only one runs at a time
- [ ] Tests cover unlocking, affordability and one-gig-at-a-time through the rules module
