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

- `config.toml`: the site's title and author, its description for search engines and link previews, the email and GitHub account, and `sections`, the sections of the page, in order. Each section lists its projects. A section with a `title` gets a heading, and its projects are listed in the contents, which come before the first such section.
- `templates/base.html`: what every page shares: the `<head>`, the link that skips to the main content, the header, and the footer. The `<head>` loads Kiwi JS, from `static/projects/kiwijs/`, which puts the animals on the page, at half their usual size, with the skydiver and the speed flyer turned on.
- `templates/index.html`: the home page. Inside `<main>`, it adds the introduction, then a `<section>` for each section, with an `<article>` for each project, holding the project's title as a heading, with its source and website links, the project's HTML with its code highlighted, then its screenshots, if any, in a `<figure>`, with their sizes read from the image files.
- `templates/404.html`: the page GitHub Pages shows for an address that doesn't exist. GitHub Pages shows it at that address, so its `<base href="/">` makes it load its files from the site root, and it leaves out the skip link, which would go to the home page. Opened as a file, it shows unstyled.
- `content/_index.md`: the introduction at the top of the home page, as HTML.
- `content/projects/<name>/index.md`: a project's HTML fragment: its description. The fragment is HTML, not Markdown, so it is copied as it is. Its front matter sets `title`, the project's heading and its name in the contents. A project without a title, such as the signature, has no heading. Under `[extra]`, the front matter can set:
  - `source` and `website`, the addresses of the project's source and its website. They show at the right of the heading, or below it on a narrow screen, as Source on GitHub and Website, with the icons of the calculator games' emulator.
  - `offline = true`, to show the website's link as Website temporarily offline.
  - `code`, the files next to `index.md` to show highlighted, each as `{ file = "<file name>", language = "<language>" }`, such as `c`, `bash` or `wolfram`. Add `skip_lines = <number>` to leave out lines at the top of the file, such as a shebang line. Each file's code goes where the HTML has `<pre data-file="<file name>"></pre>`, and the build fails if that is missing.
  - `screenshots`, the images in `static/projects/<name>/screenshots/`, each as `{ file = "<file name>", alt = "<description>" }`. The description is read out by screen readers in place of the image, so say what the image shows. Add `href = "<path>"`, relative to `static/projects/<name>/`, and `name = "<name>"` to make the screenshot a link with its name under it, as the calculator games do to open in their emulator.
  - `screenshot_folder`, the folder in `static/projects/<name>/` that holds the screenshots, `screenshots` unless set. Set it to `""` for screenshots in `static/projects/<name>/` itself, as the calculator games do, whose emulator loads them from there.
  - `screenshot_scale`, how many times bigger to show the screenshots, with sharp pixels, for small images such as a calculator's.
- `og-image.svg`: the source of `static/og-image.png`, the picture in link previews. After changing it, run `inkscape og-image.svg -o static/og-image.png -w 1200 -h 630`.
- `highlighting/vim.json` and `highlighting/vim-dark.json`: the highlighting themes, with the colours of Vim's default light and dark colour schemes, and the background of the code blocks. Zola turns them into `docs/giallo-light.css` and `docs/giallo-dark.css`, and the pages use the dark one in dark mode.
- `static/`: files copied into `docs/` as they are: `CNAME`, `.nojekyll`, which stops GitHub Pages running Jekyll, `favicon.svg`, `og-image.png`, `style.css`, the styles of every page, with their colours as variables at the top, a dark mode, and print styles, the screenshots, and the calculator games' emulator, in `static/projects/basicgames/emulator/`, a copy of the `emulator` folder of the basicgames repository, without its tests and the files used to develop it. It also holds the Kiwi JS guide, in `static/projects/kiwijs/`, a copy of the kiwijs repository without its tests and README.

## Adding a project

1. Create `content/projects/<name>/index.md`, with a `title`, and `render = false` so that the project has no page of its own. Use any other project as a template. To show long output, such as a tool's help, fold it into `<details>` with a `<summary>`, as `gpmlcli` does.
2. Optionally, add code files next to it, or screenshots under `static/projects/<name>/screenshots/`, and name them in the front matter.
3. Add `<name>` to the `projects` of a section in `config.toml`, where it should appear on the page.
4. Run `make`, and commit the change with the regenerated `docs/`.
