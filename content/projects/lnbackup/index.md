+++
title = "lnbackup"
render = false

[extra]
source = "https://github.com/paulbearddotname/lnbackup"
+++

<p>lnbackup is a backup program capable of creating backup directories that mirror the source without duplicating unmodified files.</p>

<p>
    Each run results in a new backup directory named with the date and time the backup started.
    Each backup directory is a complete mirror of the source.
    Unmodified backup files are hard linked.
    New backup files are created as copy-on-write duplicates of source files if possible.
    Files are also indexed by hash to identify moved, renamed, and duplicate files.
    Unless -q is given, older backups are pruned: after a day, one is kept for each day, and after a month, one for each week.
</p>

<figure>
    <img src="projects/lnbackup/lnbackup.svg" alt="lnbackup: each backup is a full mirror, and unchanged files are hard linked to one copy." width="1200" height="630">
</figure>

<details>
    <summary>Usage</summary>

    <pre><samp><span class="prompt">$</span> <kbd><span class="z-l-3 z-d-6">lnbackup</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">h</span></kbd>
lnbackup version 1.6.0
Copyright (c) 2026 Paul Beard.
Website: paulbeard.name

lnbackup is a backup program capable of creating backup directories that mirror the source without duplicating unmodified files.

Usage: lnbackup [-h] [-q] [-e EXCLUDE_FROM] SRC_FROM DEST
       lnbackup [-h] -p DEST

Options:
 -h              show this help
 -p              only prune   the destination directory
 -q              skip pruning the destination directory
 -e EXCLUDE_FROM read exclude list from file
 SRC_FROM        read source  list from file
 DEST            destination directory
</samp></pre>
</details>
