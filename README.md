# kodasdream.github.io

Personal site for Cservid Zsombor, published with GitHub Pages at https://kodasdream.github.io/. The root page only redirects to the site under `personal/`.

- `personal/index.html`: the main page, written by hand. The newsletter block between `posts:start` and `posts:end` is filled by the build. Parts between `<!-- cr -->` and `<!-- /cr -->` are left out of `personal-work/`.
- `personal/newsletter/`: the newsletter, one page per post, and RSS feeds. Generated from `posts/`.
- `personal/lifting/`: best lifts. Generated from `data/overview.json`, a copy of the Overview page of the Strength Sheet.
- `colorogue/`: the ColoRogue page (https://kodasdream.github.io/colorogue/), with its own source, build and tests. See `colorogue/README.md`. The old `colorogue-site` repository only redirects to it.
- `personal-work/`: the same site without ColoRogue, for job applications. All of it is generated, and the build stops if ColoRogue or itch.io is named in it.
- `personal/assets/`: `site.css` (every colour and radius is a token), `site.js` (theme, jump dialog, copy buttons, tile monogram), `gf.js` (the GameFeel chart, live from the public CSV, with a saved copy in `gf/`), `news.js`, `lifting.js`.

## Build

    node tools/build.mjs

Run it after any change to `personal/index.html`, `posts/`, `data/overview.json` or `tools/`. When a file in `personal/assets/` changes, bump `V` in `tools/shell.mjs` and the `?v=` values in `personal/index.html`.

## Write a post

Copy `posts/_template.md` to `posts/YYYY-MM-DD-name.md`. The category is `personal`, `gamefeel` or `colorogue`. Then build. This repository is public, so a pushed draft can be read by anyone.

    node tools/draft-colorogue.mjs 9949 "Title" "Summary"          a build changelog as a post, without its Tested section
    node tools/draft-gamefeel.mjs <from-commit> HEAD "Title"       new entries between two commits of the benchmark site

Both write a file into `posts/` for you to read and edit first. The build never deletes a page: it names any newsletter folder whose post is gone.
