# 08: Universe stage: colonies, fleets and anomalies

**What to build:** The Universe stage becomes real. The view is a 3D star map that starts on Earth and pulls the camera back each time a colony is founded: Moon, Mars, the asteroid belt, Jupiter's moons, and outward to nearby stars, seven colonies in all. Each colony is a gig; fleets are the automation and show as small moving lights between Earth and their colony. The player can drag to rotate the map. The stage has its own skills, equipment and a lifestyle ladder ending in "Simulate a guy learning AI in his bedroom". Anomalies appear as a signal on the star map with a time ring; clicking one in time pays out. The end screen that follows the last goal is given its final look, with the run's stats and "Run the simulation again".

**Blocked by:** 02, 03

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 7, 25–40, 74)

- [ ] The star map is a 3D scene; the camera pulls back as colonies are founded (a fade with reduced motion); the map can be dragged
- [ ] Seven colonies, fleets, skills, an equipment ladder and a lifestyle ladder ending in the stage goal, all with labels, icons and jokes
- [ ] Fleets appear as moving lights on routes, tidy at large counts
- [ ] Equipment and lifestyle purchases visibly change the scene
- [ ] An anomaly is clearly visible on the map with its time left; clicking it pays; missing it costs nothing
- [ ] The end screen has its final look and works: stats, dismiss, run again
- [ ] Checked in the browser nearly empty and fully bought, at wide and phone widths, in full and light modes
- [ ] Only the Universe stage's folder and the end screen are changed, apart from any small shared change listed in the report. Prices are first-pass; ticket 10 sets the final numbers
