# Paul's website

The site is a single page, with a 404 page for addresses that don't exist, built by [Zola](https://www.getzola.org) into `docs/`, and served by GitHub Pages from that folder at the domain in `static/CNAME`.
Don't edit `docs/` by hand: `make` regenerates it from the files below.

## Website

https://paulbeard.name

## Requirements

- Zola 0.23 or later: `brew install zola`
- `make`

## Build

```bash
make
```

Commit the regenerated `docs/` with the change that caused it, so that the live site matches the source.

You can also open `docs/index.html` in a browser as a file.
To preview the site at http://127.0.0.1:1111, rebuilt and reloaded on every save:

```bash
make serve
```

`make check` builds the site without writing it, to catch errors.
It warns that each project page is an orphan, which is expected: the pages have `render = false`, and appear only on the home page.

## Files

- `config.toml`: the site's title, its description for search engines and link previews, the email and GitHub account, and `projects`, the list of sections on the page, in order.
- `templates/base.html`: what every page shares: the `<head>`, the styles, with a dark mode, and the header.
- `templates/index.html`: the home page. Inside `<main>`, it adds an `<article>` for each project, holding the project's HTML, then its highlighted source file, if any, then its screenshots, if any, in a `<figure>`, with their sizes read from the image files.
- `templates/404.html`: the page GitHub Pages shows for an address that doesn't exist. GitHub Pages shows it at that address, so its `<base href="/">` makes it load its files from the site root. Opened as a file, it shows unstyled.
- `content/projects/<name>/index.md`: a project's HTML fragment: a heading, a description and links. The fragment is HTML, not Markdown, so it is copied as it is. Its front matter can set, under `[extra]`:
  - `source`, a source file next to `index.md` to show highlighted, and `language`, its language, such as `c` or `bash`.
  - `skip_lines`, the number of lines to leave out of the top of `source`, such as a shebang line.
  - `screenshots`, the images in `static/projects/<name>/screenshots/`, each as `{ file = "<file name>", alt = "<description>" }`. The description is read out by screen readers in place of the image, so say what the image shows.
  - `screenshot_scale`, how many times bigger to show the screenshots, with sharp pixels, for small images such as a calculator's.
- `highlighting/vim.json` and `highlighting/vim-dark.json`: the highlighting themes, with the colours of Vim's default light and dark colour schemes, and the background of the code blocks. Zola turns them into `docs/giallo-light.css` and `docs/giallo-dark.css`, and the pages use the dark one in dark mode.
- `static/`: files copied into `docs/` as they are: `CNAME`, `.nojekyll`, which stops GitHub Pages running Jekyll, `favicon.svg`, and the screenshots.

## Adding a project

1. Create `content/projects/<name>/index.md`, with `render = false` in its front matter, so that the project has no page of its own. Use any other project as a template.
2. Optionally, add a source file next to it, or screenshots under `static/projects/<name>/screenshots/`, and name them in the front matter.
3. Add `<name>` to `projects` in `config.toml`, where it should appear on the page.
4. Run `make`, and commit the change with the regenerated `docs/`.
