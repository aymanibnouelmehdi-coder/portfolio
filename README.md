# Ayman Ibnou El Mehdi — portfolio

A personal site for an IT student in Morocco, documenting study in programming, databases, and networking on the way toward cybersecurity.

The app stays on Vite. It is a frontend-only site with a working structure already in place, so it was redesigned in place rather than rebuilt on Next.js.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- Motion (Framer Motion) for a few entrance transitions
- Three.js and React Three Fiber for one hero scene
- Lucide React for icons

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

```bash
npm run lint
npm run build
npm run preview
```

## Edit content

Personal facts live in `src/data/`:

- `profile.ts` — name, bio, links, CV flag, email
- `skills.ts` — categories and honest proficiency labels
- `projects.ts` — project entries; current ones are marked `placeholder: true`
- `certifications.ts` — courses and completed credentials
- `timeline.ts` — the roadmap shown in About

Set `profile.email` when you want a mailto link. Set `cvConfig.isAvailable` to `true` after adding the PDF at `public/documents/`.

## Motion and WebGL

The hero loads a small 3D study model only when WebGL is available and `prefers-reduced-motion` is not set. Otherwise it shows a static drawing. The scene pauses while the tab is hidden.

## Digital workspace (hero)

The hero shows a retro terminal and a robot companion (`src/components/workspace/`). Phase 1 is a 2D scene built from flat WebP layers in `src/assets/characters/`.

- `characters.ts` — the only file that names the assets and their geometry. Swap it for GLB paths in Phase 3.
- `workspaceStore.ts` — tiny shared state: current section, hover, click, rest.
- `screenContent.ts` — what the CRT says per section, computed from `src/data/`.
- `RetroComputer.tsx`, `RobotCompanion.tsx`, `TerminalScreen.tsx` — the characters; `DigitalWorkspace.tsx` composes them; `WorkspaceDock.tsx` brings the screen back briefly after the hero has scrolled away.

Reduced motion shows a still scene with the final screen text. Touch devices skip pointer tracking and parallax.
