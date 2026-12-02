# Paul's website

The site is a single page, `index.html`, served by GitHub Pages at the domain in `CNAME`. Don't edit `index.html` by hand: the `build` script generates it from the files under `projects/`.

## Building

```bash
./build
```

The script can be run from any directory, since it changes to its own directory first. It needs `bash` and `vim`, and it stops at the first command that fails.

## What the build script does

1. **Adds the repository root to `PATH`** so the project scripts can call the `tohtml` helper. `tohtml` runs Vim's `:TOhtml` on a source file, which writes a syntax-highlighted `<file>.html` next to it.

2. **Converts source code to highlighted HTML.** Two projects keep their code as real source files and have converter scripts:
   - `projects/signature/signaturetohtml` converts `signature.c`
   - `projects/bashoneliners/bashonelinerstohtml` converts `bashoneliners.sh`

   Each script runs `tohtml` and takes two things from Vim's output:
   - `vim.css`: the sorted `.class { ... }` rules from Vim's `<style>` block.
   - `pre.html`: the `<pre>` block, with Vim's `id` attribute and line-number spans removed. The shebang (`#!`) line is dropped from the one-liners.

   Then it deletes the intermediate `.html` file.

3. **Writes `index.html`.** Everything after this step goes to `index.html`, in this order:
   - The `<head>`, with the base CSS followed by the `vim.css` rules from every project, merged and deduplicated (`sort -u`).
   - The page header: the title and a table with the email and GitHub links.
   - The signature: `projects/signature/comment.html`, an HTML comment with the derivation notes, then the signature's highlighted `pre.html`.
   - The project sections, in this fixed order: `dzadsb`, `dzwinds`, `bashoneliners`, `gpmlcli`, `lnbackup`, `basicgames`. For each project directory, the script adds:
     - `index.html`, the project's hand-written HTML fragment (a heading, a description and links), if it exists. A project without one is skipped.
     - `pre.html`, the generated code block, if it exists.
     - Every file in `screenshots/`, sorted by name, as an `<img>` in one `<p>`.
     - Every file in `downloads/`, sorted by name, as a link in a "Download" paragraph.

     Lines in the fragments are indented to fit the page, except lines inside `<pre>` blocks, which are copied unchanged so the preformatted text stays as it is.
   - The closing `</body>` and `</html>` tags.

## Adding a project

1. Create `projects/<name>/index.html` with an `<h2>` anchor heading. Use any other project's fragment as a template.
2. Optionally, add a `screenshots/` or `downloads/` directory, or a `pre.html` (with a matching `vim.css`) for highlighted code.
3. Add `<name>` to the `for PROJECT in ...` list in `build`. The list sets the order of the sections on the page.
4. Run `./build` and commit the regenerated `index.html`.

## Linting

```bash
./lint
```

`lint` runs `shellcheck` on every file in the repository that starts with `#!`, skipping hidden files and directories.
