# The Studio — interactive portfolio (first version)

A contemporary Indian creative studio, built in 3D in the browser. The room is the navigation;
Marshal, a stylised golden retriever, is the host.

Stack: React 19 + TypeScript + Vite, React Three Fiber / three.js (3D), Framer Motion (page transitions).
No external services, no downloaded 3D models: every object and texture is generated in code.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

Deploying: `dist/` is a static site. `public/_redirects` (Netlify) and `vercel.json` (Vercel) make deep
links like /work/films-motion work.

## Edit the content (no 3D knowledge needed)

| What | File |
| --- | --- |
| Name, role, intro screen, email / LinkedIn / Instagram | `src/data/site.ts` |
| Marshal's dialogue (welcome, hints, quips, about, contact) | `src/data/marshal.ts` |
| The six categories, their colours, layout, and Marshal's line for each | `src/data/categories.ts` |
| Projects (title, client, year, role, brief, concept, execution, output, images, videos) | `src/data/projects.ts` |
| About page | `src/data/about.ts` |

### Adding real work
1. Put files in `public/work/<category-slug>/`, e.g. `public/work/films-motion/film-01.jpg`.
2. In `src/data/projects.ts`, set `src: '/work/films-motion/film-01.jpg'` on the media item.
   Videos: `src` for an .mp4, or `embed` for a YouTube/Vimeo embed URL.
3. Set `placeholder: false` to remove the "Placeholder project" flag.
Anything without a `src` is drawn as a labelled placeholder, so layouts never break.

## Edit the room
- `src/three/layout.ts` — every position: furniture, numbered hotspots, camera framing, Marshal's spots.
- `src/three/textures.ts` — the procedural textures: nakashi carving, jaali, dhurrie, Kota-stone floor, miniature paintings, block prints.
- `src/three/Worktable.tsx`, `Cabinets.tsx`, `Shelves.tsx`, `WallDisplay.tsx`, `Props.tsx`, `Plants.tsx`, `Room.tsx` — the furniture.
- `src/three/Marshal.tsx` — Marshal's model, poses and behaviour.

## How the room maps to the work
| Object | Opens |
| --- | --- |
| Credenza, top (flat) drawer | 01 Visual Communication |
| Credenza, middle drawer | 02 Social & Digital |
| Cine camera on the arch shelves | 03 Films & Motion |
| Tall jaali cupboard | 04 Art Direction & Photoshoots |
| Credenza, deep bottom drawer | 05 Words & Stories |
| Wall of frames | 06 The Playground |
| Sketchbook on the worktable | About |
| Laptop on the worktable | Contact |

## Known limitations of this first version
- Marshal and the furniture are stylised forms built from primitives, not sculpted/rigged models. For a production
  character, model Marshal in Blender, export a glTF with walk/sit/sleep animations, and swap it into `Marshal.tsx`.
- The 3D room needs WebGL. Every category is also reachable from the nav, the strip at the bottom of the room,
  and the /work index, so the work is never locked behind the 3D.
- The contact form opens the visitor's email app (mailto). A real form needs a service such as Formspree.
