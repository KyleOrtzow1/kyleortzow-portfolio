# Kyle Ortzow's portfolio

The source of [kyleortzow.com](https://kyleortzow.com), drawn as a statistical atlas in the tradition of William Playfair, Joseph Priestley and the mid-century world atlases. My name is an island on a sea chart, each project has its own figure, and experience is a chart of time.

Built with [Astro](https://astro.build), a WebGL shader and no UI framework.

## Run it

Needs [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:4321. Pages update as you save.

`npm run build` writes the finished site to `dist/`, and `npm run preview` serves that build.

## Change it

| To change | Edit |
| --- | --- |
| A project, or add one | `src/content/projects/`, one Markdown file for each |
| Experience | `src/data/experience.ts` |
| Skills | `src/data/skills.ts` |
| Contact links and the site description | `src/data/site.ts` |
| Résumé | `public/kyle-ortzow-resume.pdf` |
| Colors for day and night | `src/styles/global.css`, and the tints at the top of `src/scripts/chart.js` |

### Adding a project

Copy one of the files in `src/content/projects/`. The file name becomes the address. The front matter sets its place in the order, the tools and `marker`, which is the letter of the name the project stands on, counted from 0, and whether its label sits above or below. `src/content.config.ts` describes every field.

`live` is where people can use the project. It appears on the homepage as well as the project page. `figure` names a drawing from `src/components/figures/`. A new drawing also needs a line in `src/components/Figure.astro` and in `src/content.config.ts`.

## The map

`public/chart/*.field` hold the name as a grid of heights, above and below sea level. `src/scripts/chart.frag` draws the contours from them on every frame, which is how the water moves. Visitors who ask for reduced motion get a still map, and browsers without WebGL get a flat drawing of it.

To redraw the name, run `tools/chart/render-name.mjs` (needs Playwright) and then `tools/chart/make-field.py` (needs NumPy, SciPy and Pillow). `tools/chart/render-og.mjs` makes the picture shown in link previews.

## Hosting

Vercel builds and deploys `master`. Pull requests get their own preview.
