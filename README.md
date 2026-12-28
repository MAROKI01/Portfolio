# Noureddine Tahadout — portfolio

Public site: https://noureddinetahadout.vercel.app/

The V58 editorial portfolio is a dependency-free static site. Its deployable source is under `portfolio/` (HTML, CSS, browser JavaScript, and assets), with separate phone-specific styles and interactions.

Run `npm run build` to copy the public source to `dist/` and retain compatibility with the previous CV download URL. Run `npm run dev` (after installing the existing development dependencies) to serve the source locally. Vercel uses the explicit build and output configuration in `vercel.json` and preserves old category/project routes.

The previous React implementation remains in Git history and in the legacy `src/` and `public/` folders; it is no longer the production entrypoint. The launch commit has the previous production commit as its parent, so it can be reverted without erasing history.

Photograph and map attributions appear in the About section and `portfolio/assets/licenses/story-photographs.txt`. Other component/icon/font notices are included in the source.

Component attribution: [Rare UI](https://rareui.com/) and [Lightswind UI](https://lightswind.com/) are credited for applicable free components; see the included notices. Other motion effects are independently authored.
