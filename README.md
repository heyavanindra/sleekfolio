# Avanindra Tiwari

My personal site for selected work, writing about software, and experiments in how interfaces feel.

[Visit avanindra.in](https://www.avanindra.in/)

- **Writing** covers building software and what I learn along the way. [Read the articles](https://www.avanindra.in/blog)
- **Crafts** collects interactive UI experiments, starting with keyboard-navigable Depth Tabs and the code behind them. [Try the components](https://www.avanindra.in/crafts)
- **Repository of Curiosities** is a reading archive for papers, RFCs, books, and essays worth coming back to. [Browse the archive](https://www.avanindra.in/archive)
- **Photographs** brings together frames from 35mm and medium format. [View the photographs](https://www.avanindra.in/photography)

## Design details

A fine grain sits behind the page, and torn-paper corners frame the Crafts section. Depth Tabs use a sliding selection indicator and respect reduced-motion preferences. Press **M** to toggle the click sounds.

## Run locally

Install Bun and Node.js 20.9 or newer, then run these commands from the repository root.

```bash
bun install --frozen-lockfile
bun run dev
```

Open [localhost:3000](http://localhost:3000). Use `bun run build` to create a production build and `bun run start` to serve it locally. Use `bun run lint` to run Biome.

## Where to make changes

The site uses Next.js 16 App Router, React, TypeScript, Tailwind CSS 4, and Motion. Content lives in the repository as TypeScript or MDX.

| To update                               | Edit                                                               |
| --------------------------------------- | ------------------------------------------------------------------ |
| Homepage copy, projects, and experience | [`src/config/`](src/config/)                                       |
| Articles and their frontmatter          | [`src/data/blog/`](src/data/blog/)                                 |
| Reading archive entries                 | [`src/data/archive/entries.ts`](src/data/archive/entries.ts)       |
| Craft listings and copyable source      | [`src/data/crafts.ts`](src/data/crafts.ts)                         |
| Photo spreads and captions              | [`src/data/photography/photos.ts`](src/data/photography/photos.ts) |
| Global styles and background grain      | [`src/app/globals.css`](src/app/globals.css)                       |
