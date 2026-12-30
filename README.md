# mini-trellis documentation website

Bilingual homepage and documentation for [mini-trellis](https://github.com/Tiger-zzZ/mini-trellis), built with Jekyll 3.10.0 and hosted on [GitHub Pages](https://mini-trellis.github.io/). The site uses local layouts, CSS, and JavaScript; it has no remote theme or external font dependency.

## Content ownership

- **Guides and contribution pages:** edit the paired Markdown files in the main mini-trellis repository. Generated pages identify their original file with `source_path`.
- **Homepage and presentation:** edit `index.md`, `zh/index.md`, `_data/launch.json`, `_includes/launch-home.html`, `_layouts/` and `assets/site.*` here.
- **Historical releases:** maintain the versioned pages in `releases/` and `zh/releases/`. Keep measurements tied to their tested version.
- **Navigation and version:** generated into `_data/` by the synchronization command. Use stable topic names in the sidebar. Define page groups in the main repository’s sync script. The scenario and contributor guides link to the `case-` walkthroughs.
- **Brand assets:** maintain `docs/assets/logo.svg` and `wordmark-*.svg` in the main repository. The synchronization command copies them here and uses the same logo for `assets/favicon.svg`.

If CSS, JavaScript or the search schema changes without a new CLI version, update `docs_revision` in `_config.yml` so returning readers get matching assets.

The workflow demo uses `_data/replay.json` for its timed captions and transcript. The website replaces the GIF between the `todo-replay` and `replay-end` comments in the two demo guides with an interactive player. The `todo-app` comment marks the live example. Sync extracts the four browser files from the `solution` in `docs/assets/todo-list.zip`. Keep the downloadable code, GIFs, captions and assertions in sync when the exercise changes.

For 0.5.x, publish the guide sources on `release/0.5.x` first. Check that every “View document source” link resolves to the matching Markdown file before deploying the site. The eight guide pairs in `release_guides` also link to the source files at the `v0.5.2` release tag. Keep `release_reference` pinned to that version.

From the main repository, synchronize an explicit website checkout.

```bash
python3 scripts/sync-docs-site.py --site /path/to/mini-trellis.github.io
python3 scripts/sync-docs-site.py --site /path/to/mini-trellis.github.io --check
```

The command writes known guide and asset paths. It does not delete files, invoke Git, or publish.

## Build and preview

With Ruby and Bundler installed, use the versions in `Gemfile.lock`:

```bash
bundle install --path vendor/bundle
bundle exec jekyll build
python3 scripts/check-site.py
bundle exec jekyll serve --host 127.0.0.1
```

Python 3.9+ is used for the source-sync and link checks. Open the localhost URL printed by Jekyll. Deployment continues to use the existing GitHub Pages repository configuration.

## Verify a change

- Check source synchronization from the main repository.
- Build the site and run `scripts/check-site.py`: local links, assets, fragments, duplicate IDs, and the search index.
- Review one homepage and one document in desktop and mobile viewports.
- Check both languages, search results, command copying, video playback, keyboard interaction, and the mobile documentation menu.
- Check that installation, migration and documentation links open the correct language. Search for the CLI commands and skill names in each language.
- Check the quickstart in an existing project and a new repository. Verify the cited development commands in the former and the installed guide in the latter. Give interactive setup and read-only checks separate copy buttons.
- Run `git diff --check` in both repositories.

After a Pages deployment, open `/case-guide-links/` and `/zh/case-guide-links/`. The `.trellis/spec/chat/stream.md` link should open the matching language’s streaming example at `#contract`. Copy the first code block and confirm that the relative Markdown target, language suffix and fragment survived intact. GitHub Pages includes [jekyll-relative-links](https://github.com/benbalter/jekyll-relative-links), which the local build omits. Keep it disabled because the exporter already resolves links outside code samples.

Search reads the generated `search.json` and filters by the current language. `_data/guide_topics.json` maps common skill names, commands and file paths to bilingual sections. When renaming a section, check those targets and the first search result in both languages. Core content and navigation remain available without JavaScript. Existing guide URLs are retained; historical section links in the day-to-day guide lead to their new reference pages.

The homepage loads its npm download badge from Shields.io. If the image is unavailable or JavaScript is disabled, the npm link remains readable. Star History links to the interactive service; the site does not embed access tokens.

[Maintenance and release workflow](https://github.com/Tiger-zzZ/mini-trellis/blob/release/0.5.x/docs/maintenance-workflow.md).
