# Paul's website

The site is a single page, built by [Zola](https://www.getzola.org) into `docs/`, and served by GitHub Pages from that folder at the domain in `static/CNAME`.
Don't edit `docs/` by hand: `make` regenerates it from the files below.

## Website

https://paulbeard.name

## Requirements

- Zola 0.23 or later: `brew install zola`
- `make`
- Optionally, `shellcheck`, for `make lint`

## Build

```bash
make
```

Commit the regenerated `docs/` with the change that caused it, so that the live site matches the source.

To preview the site at http://127.0.0.1:1111, rebuilt and reloaded on every save:

```bash
make serve
```

`make check` builds the site without writing it, to catch errors.
It warns that each project page is an orphan, which is expected: the pages have `render = false`, and appear only on the home page.

## Files

- `config.toml`: the site's title, email and GitHub account, and `projects`, the list of sections on the page, in order.
- `templates/index.html`: the page. For each project, it adds the project's HTML, then its highlighted source file, if any, then its screenshots, if any.
- `content/projects/<name>/index.md`: a project's HTML fragment: a heading, a description and links. The fragment is HTML, not Markdown, so it is copied as it is. Its front matter can set, under `[extra]`:
  - `source`, a source file next to `index.md` to show highlighted, and `language`, its language, such as `c` or `bash`.
  - `skip_lines`, the number of lines to leave out of the top of `source`, such as a shebang line.
  - `screenshots`, the file names of the images in `static/projects/<name>/screenshots/`.
- `highlighting/vim.json`: the highlighting theme, with the colours of Vim's default light colour scheme.
- `static/`: files copied into `docs/` as they are: `CNAME`, `.nojekyll`, which stops GitHub Pages running Jekyll, and the screenshots.

## Adding a project

1. Create `content/projects/<name>/index.md`, with `render = false` in its front matter, so that the project has no page of its own. Use any other project as a template.
2. Optionally, add a source file next to it, or screenshots under `static/projects/<name>/screenshots/`, and name them in the front matter.
3. Add `<name>` to `projects` in `config.toml`, where it should appear on the page.
4. Run `make`, and commit the change with the regenerated `docs/`.

## Lint

```bash
make lint
```

`lint` runs `shellcheck` on every file in the repository that starts with `#!`, skipping hidden files and directories.
