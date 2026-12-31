# mini-trellis documentation website

Bilingual homepage and documentation for [mini-trellis](https://github.com/Tiger-zzZ/mini-trellis), built with Jekyll 3.10.0 and hosted on [GitHub Pages](https://mini-trellis.github.io/). Layouts, scripts and styles live in this repository. The site uses system fonts.

## Content ownership

- **Guides and contribution pages.** Edit paired Markdown files on the [`release/0.5.x` branch](https://github.com/Tiger-zzZ/mini-trellis/tree/release/0.5.x). Generated pages identify their original file with `source_path`.
- **Homepage and presentation:** edit `index.md`, `zh/index.md`, `_data/launch.json`, `_includes/launch-home.html`, `_layouts/` and `assets/site.*` here.
- **Historical releases:** maintain the versioned pages in `releases/` and `zh/releases/`. Keep measurements tied to their tested version.
- **Navigation and version:** generated into `_data/` by the synchronization command. Use stable topic names in the sidebar. Define page groups in the main repository’s sync script. The scenario and contributor guides link to the `case-` walkthroughs.
- **Brand assets:** maintain `docs/assets/logo.svg` and `wordmark-*.svg` in the main repository. The synchronization command copies them here and uses the same logo for `assets/favicon.svg`.

Use matching section IDs in each pair of guides. Place an anchor such as `<a id="setup"></a>` on its own line immediately before the corresponding H2 or H3. Keep previous IDs as aliases when headings change. Check both the table of contents and the language switch on a direct link and after scrolling.

Keep the three introductory links between `start-links` and `end-start-links` in the introduction. The scenario guide places the member data between `member-fixture` and `end-member-fixture`. Leave a blank line between the comments and the Markdown list or table so both render on GitHub and in Jekyll. Open the member table and compare its rows with the interactive preview.

If CSS, JavaScript or the search schema changes without a new CLI version, update `docs_revision` in `_config.yml` so returning readers get matching assets.

The workflow demo reads chapter positions, terminal output, captions and sample usage from `_data/replay.json`. Check that timestamps are in playback order and the initial rows start at zero. Verify that choosing a chapter works when paused, reducing motion disables autoplay and the transcript includes every line. The website replaces the GIF between the `todo-replay` and `replay-end` comments in the two demo guides with an interactive player. The `todo-app` comment marks the live example. Sync extracts the four browser files from the `solution` in `docs/assets/todo-list.zip`. Keep the downloadable code, GIFs, captions and assertions in sync when the exercise changes.

The member directory exercise lives in `docs/examples/member-directory/` in the main repository. Sync packages the listed files into `assets/member-directory.zip` and copies its fixture into `_data/members.json`. Test the extracted starter with `node --test`. Its four existing tests should pass. Both separate checks in `node --test checks/role.js` should fail until the exercise is solved. The site shows a local simulation of the expected UI, using that same fixture.

The “View page source” link opens the Markdown file used by GitHub Pages in this repository. Check that each `source_path` is available on `release/0.5.x` before switching the footer to the original guides. The eight guide pairs in `release_guides` also link to the source files at the `v0.5.3` release tag. Keep `release_reference` pinned to that version.

From the maintenance branch in the code repository, synchronize a separate website checkout.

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

Open `/case-guide-links/` and `/zh/case-guide-links/` before and after a Pages deployment. Both “Install mini” links should open `/install/`. The first code block must still copy as `[Install mini](install.md)`. Follow the separate streaming contract link and verify the language and `#contract` fragment. GitHub Pages includes [jekyll-relative-links](https://github.com/benbalter/jekyll-relative-links), which the local build omits. Keep it disabled because the exporter already resolves links outside code samples.

Search reads the generated `search.json` and filters by the current language. `_data/guide_topics.json` maps common skill names, commands and file paths to bilingual sections. When renaming a section, check those targets and the first search result in both languages. Core content and navigation remain available without JavaScript. Keep existing guide URLs and links from older sections of the day-to-day guide to the new reference pages.

The homepage loads its npm download badge from Shields.io. If the image is unavailable or JavaScript is disabled, the npm link remains readable. Star History links to the interactive service; the site does not embed access tokens.

[Maintenance and release workflow](https://github.com/Tiger-zzZ/mini-trellis/blob/release/0.5.x/docs/maintenance-workflow.md).
