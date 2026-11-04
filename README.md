# IT & Cybersecurity Portfolio

A professional, modern portfolio website for an IT student building foundations toward a cybersecurity career.

## Tech Stack

- **React 19** + **TypeScript**
- **Tailwind CSS 4** — design system with dark-first theme
- **Framer Motion** — subtle animations and micro-interactions
- **Lucide React** — iconography

## Project Structure

```
src/
├─ components/
│  ├─ sections/   # Page sections (Hero, About, Skills, etc.)
│  └─ ui/         # Reusable UI components
├─ data/          # Content as data (profile, skills, projects, certifications, timeline)
├─ context/       # Theme context
└─ lib/           # Utilities
```

## Data-Driven Content

All personal content lives in `src/data/`:
- `profile.ts` — name, bio, contact, social links
- `skills.ts` — skill categories with honest proficiency labels
- `projects.ts` — project showcase with categories
- `certifications.ts` — certifications and courses
- `timeline.ts` — learning journey roadmap

Update these files to update content across the site without touching components.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build & Deploy

```bash
npm run build
```

Deploy to Vercel, Netlify, or any static host:

```bash
npx vercel
```

## Customization

1. Edit `src/data/profile.ts` with your actual information
2. Add real projects to `src/data/projects.ts`
3. Update certifications in `src/data/certifications.ts` as you complete them
4. Adjust timeline in `src/data/timeline.ts` as you progress

## Design Principles

- Dark theme primary, light mode toggle available
- Deep charcoal/navy backgrounds with cyan/blue accents
- Subtle terminal developer elements, never excessive
- Minimalist editorial layout
- Mobile-first responsive design
- Accessibility-first, semantic HTML
