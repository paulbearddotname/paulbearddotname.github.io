+++
title = "GoPro Media Library CLI"
render = false

[extra]
source = "https://github.com/paulbearddotname/gpmlcli"
+++

<p>gpmlcli is a tool for uploading, and downloading GoPro videos to, and from the GoPro Media Library.</p>

<p>
    Videos are matched by name, so a video that is already in the library is not uploaded again, and a video that is already in the directory is not downloaded again.
    Downloaded videos are given the modification time of when they were captured.
</p>

<figure>
    <img src="projects/gpmlcli/gpmlcli.svg" alt="gpmlcli: upload videos to, and download them from, the GoPro Media Library, matched by name." width="1200" height="630">
</figure>

<details>
    <summary>Usage</summary>

    <pre><samp><span class="prompt">$</span> <kbd><span class="z-l-3 z-d-6">gpmlcli</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">h</span></kbd>
gpmlcli version 1.4.0
Copyright (c) 2026 Paul Beard.
Website: paulbeard.name

gpmlcli is a tool for uploading, and downloading GoPro videos to, and from the GoPro Media Library.

Usage: gpmlcli [-h] COMMAND

Commands:
 login EMAIL PASSWORD
 logout
 list [-t] [-c]
 find [-c] SRC...
 rename FROM TO
 delete NAME...
 upload   [-v] [-P PARALLEL] SRC...
 download [-v] [-P PARALLEL] [-C CHANGE_DIRECTORY] [NAME...]

Options:
 -h                   show this help
 -t                   sort by captured at timestamp
 -c                   align the output in columns
 -v                   report videos that already exist
 -P PARALLEL          number of transfers at once
 -C CHANGE_DIRECTORY  download into this directory
 EMAIL                account email address
 PASSWORD             account password
 SRC                  file or directory to upload or find
 FROM                 current video name
 TO                   new video name
 NAME                 video name

Examples:
  Upload all missing videos from the Downloads directory, four at a time
    gpmlcli   upload -P 4    ~/Downloads
  Upload a particular video, and show the progress meter
    gpmlcli   upload         GH011234.MP4
  Download all missing videos to the Downloads directory, four at a time
    gpmlcli download -P 4 -C ~/Downloads
  Download a particular video to the current directory
    gpmlcli download         GH011234.MP4
</samp></pre>
</details>
