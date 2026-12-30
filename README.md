# www.corechiro.co.uk

The website of Core Chiro, Dr Ka Kin Lee's chiropractic practice in Ham,
Richmond. Built and looked after by Blueprint (blueprintwebsitedesign.co.uk).

- `src/editable/` and `public/uploads/` are Ka Kin's own words and photos.
  He changes them himself at www.corechiro.co.uk/edit/, and each change is a
  commit here by the Blueprint editor.
- Every push to `main` builds the site (`npm run build:live`) and puts it live
  on GitHub Pages (`.github/workflows/pages.yml`).
- `vendor/blueprint-editor/` is a copy of the Blueprint editor.

Built from Blueprint's own copy with `scripts/export-repo.sh`; make site
changes there, not here.
