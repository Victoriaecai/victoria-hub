# victoria-hub

Victoria Cai's portfolio site: [victoriaecai.github.io/victoria-hub](https://victoriaecai.github.io/victoria-hub/)

Built with React, TypeScript, Vite and Framer Motion.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build
npm run lint
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.

## Structure

```
src/
  data/          content: projects, art pieces, profile links  ← edit these to update the site
  pages/         Home, Projects, Gallery
  components/    Layout, Navbar, Modal, Water (animated background + ripples)
  styles/        global design tokens and shared classes
```
