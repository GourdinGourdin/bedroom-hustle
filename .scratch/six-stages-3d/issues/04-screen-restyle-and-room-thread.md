# 04: Screen restyle, the pull-out into the Room, and threads

**What to build:** The Screen stage stays a flat computer desktop but is redrawn in the clean modern look: desktop, icons, the Claude window, the casino (blackjack and roulette) and the spam pop-up. Behaviour is unchanged. When the player buys the Screen's stage goal, the camera pulls out of the computer screen into the 3D bedroom; with reduced motion this is a simple fade. In the Room, "Post a thread" gets a proper control near the view with its cooldown shown, and the room reacts while a thread is live (phone buzzing, notifications, a glow on the screen).

**Blocked by:** 02, 03

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 8, 9, 41–44, 53, 70, 74)

- [ ] The Screen stage uses the new tokens throughout; nothing pixel-styled remains in it
- [ ] Claude window (including minimise), casino games and the one-time spam pop-up behave exactly as before
- [ ] Buying "Set up a real desk" plays the pull-out transition into the 3D Room; reduced motion gets a fade
- [ ] The Room has a "Post a thread" control near the view showing the active time and the cooldown
- [ ] The room visibly reacts while a thread is live
- [ ] Checked in the browser at 1280×800 and phone width; the casino window fits
- [ ] This ticket owns the Screen stage's folder, the casino folder and the Room's thread control and reaction
