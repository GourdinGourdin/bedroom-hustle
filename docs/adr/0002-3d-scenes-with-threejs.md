# Stage views are real 3D scenes (Three.js), replacing the 2D canvas

The pixel sprites authored in code for the first two versions looked poor to the owner ("too pixelized, we can't even distinguish the different stuff"), and all art still has to be authored by code. We prototyped the bedroom two ways (`prototype/art-style/` on branch `claude/prototype-art-style-d789f8`): smooth vector illustration and lit low-poly 3D. The owner chose 3D by looking at both. Stage views are now Three.js scenes built from low-poly primitives with real lighting and shadows; PixiJS is removed. This supersedes the "scene drawn on a canvas (PixiJS)" part of ADR 0001. The React panels and the separate rules module are unchanged.

The Screen stage is the exception: its view is a computer desktop, flat by nature, so it stays ordinary web UI.

## What we gave up

Vector illustration was lighter to run, needed no new library, and would have given one look across all six views, including the flat ones (desktop, world map, star map). To pay for 3D we make the World a globe and the Universe a 3D star map, and the game falls back to a light mode (no shadows, simpler lighting) on slow devices.
