# Counselor's Questionable Endorsements

[![CI](https://github.com/robertandrewbaker20-lang/counselor-endorsements/actions/workflows/ci.yml/badge.svg)](https://github.com/robertandrewbaker20-lang/counselor-endorsements/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/demo-live-2ea44f)](https://counselor-endorsements.vercel.app)

A class demo for the Scouting America AI merit badge. Scouts click through a fake late-night infomercial, hear a merit-badge counselor endorse products nobody should buy, and then talk about deepfakes: how they are made, who they can hurt, and what to do if one targets you.

## Why this exists

I built this as the live demo for a talk I gave Scouts working on the AI merit badge, to show how easy deepfakes have become and what to do if you're targeted. The counselor whose likeness is used gave permission. The outline of that talk is in [docs/talk](docs/talk/README.md).

## What problem it solves

Scouts need a concrete way to see that AI can put words in a real person's mouth. A lecture about deepfakes is easy to tune out. A silly endorsement of pine-cone toothpaste is not. The joke products make the ethics lesson stick, including merit badge requirement 5 (what a deepfake can do to a person, and what to do about it) and the parts of the badge about using AI carefully.

## What I built

Two pages in one Next.js app:

- An infomercial homepage. It shows four fake Scout-themed products, plays a short recorded clip when you click one, and fills in a canned endorsement line if you type your own product name.
- A Visual Lab at `/visual-lab`. A Scout types a topic such as "how a lever works." The page picks a matching 3D scene and plays a fake "print" animation, then lets you orbit the model and read the labels.

I also kept a Google Apps Script in `slides/` that rebuilds the class slide deck. Acme in those slides is a stand-in name, not a real employer.

The homepage does not show a real person's photo. The header is a text placeholder.

## Decisions

- The homepage stays plain HTML, CSS, and JavaScript in `public/`. `next.config.ts` rewrites `/` to that file, so the infomercial is not a React page.
- The Visual Lab does not call a model. `conceptForPrompt` matches a few keywords (lever, photosynthesis, pulley, water cycle). Anything else gets the lever scene, with the typed words as the title. A comment in `generateVisualConcept` marks where a real model call could go later.
- The lab loads Inter with `next/font`. The infomercial uses the CSS in `public/styles.css` and does not use that font.

## How it works

The homepage is a static page in `public/index.html`. `next.config.ts` rewrites `/` to that file. The page loads product names from `public/data/products.js` and endorsement lines from `public/data/endorsements.js`. Clicking a product plays an `.m4a` file that is already in the repo. Typing a custom product does not call a model. `endorsementForProduct` drops the typed name into one of the sentences that contain `[PRODUCT]`.

There is no video generator in this repo. The old on-page video player was removed.

The Visual Lab is a React page. `generateVisualConcept` waits about two seconds, then `conceptForPrompt` matches the keywords above. Dragging the model uses three.js. The "printer" is an animation of layers, not a device on the network.

## Tech stack

What the running app actually uses:

- Next.js 15 and React 19
- TypeScript
- Static HTML, CSS, and JavaScript for the infomercial (`public/`)
- Tailwind CSS for the Visual Lab
- three.js, React Three Fiber, and drei for the 3D model
- Framer Motion for the Visual Lab header and a few transitions
- Vercel for hosting (`vercel.json` sets the Next.js framework)

No environment variables. No database. No API route.

The slide helper is Google Apps Script. `slides/extract-pptx.py` and `scripts/split-counselor-audio.py` are one-off local scripts. They are not part of the website.

## How to run it locally

```bash
npm install
npm run dev
```

Open:

- http://localhost:3001 — the infomercial
- http://localhost:3001/visual-lab — the Visual Lab

The dev server uses port 3001. To use another port: `npm run dev -- -p 3000`.

Checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm test` needs no environment variables. `npm run test:e2e` builds the app and serves it with `next start`, then runs one Chromium smoke test.

Production build:

```bash
npm run build
npm start
```

## Screenshots

![Infomercial homepage on a desktop](docs/screenshots/infomercial-desktop.png)

Homepage at desktop width, top of the page.

![Featured products on the homepage](docs/screenshots/infomercial-products.png)

Homepage scrolled to the featured products grid.

![Infomercial homepage on a phone](docs/screenshots/infomercial-phone.png)

Homepage on a phone-sized screen.

![Visual Lab showing how a lever works](docs/screenshots/visual-lab-lever.png)

Visual Lab after printing "how a lever works," with the concept panel and the 3D model.

## Live demo

Live demo: https://counselor-endorsements.vercel.app

## What I learned

A deepfake lesson works better when the example is obviously fake. Scouts can laugh at bark-flavored trail mix and still have a serious talk about consent, reputation, and what to do if a fake video is about them.

Splitting the project into a static infomercial and a small Next.js lab kept the class site easy to click through. The Visual Lab looks like AI, and the code shows the limit of that: keyword matching is not a model. Saying so in class matters as much as the animation.

## Built with AI

Built with AI coding tools (Cursor cloud agents), reviewed by Robert. I directed the work and tested it in the browser and in class.

## License

MIT. Copyright Robert Baker. See [LICENSE](LICENSE).
