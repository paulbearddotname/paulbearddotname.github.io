+++
title = "Bash one-liners"
render = false

[extra]
code = [
    { file = "bashoneliners.sh", language = "bash", lines = [2, 6] },
    { file = "bashoneliners.sh", language = "bash", lines = [8, 11] },
]
+++

<p>One-line Bash commands for everyday jobs.</p>

<pre data-file="bashoneliners.sh" data-lines="2-6"></pre>

<details>
    <summary>See it run</summary>

    <figure class="terminal find-large" aria-label="Animation: the command typed into a Mac's Terminal, then the largest files and directories it lists">
        <figcaption>paul &mdash; -zsh &mdash; 80&times;24</figcaption>

        <pre><samp><span class="prompt">paul@MacBook ~ % </span><kbd><span class="z-l-3 z-d-6">du</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">amx</span><span class="z-l-4 z-d-4"> /</span><span>|</span><span class="z-l-3 z-d-6">sort</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">t</span><span class="z-l-3 z-d-6">$&#39;</span><span class="z-l-5 z-d-5">\t</span><span class="z-l-3 z-d-6">&#39;</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">k1nr,1</span><span>|</span><span class="z-l-3 z-d-6">head</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">100</span><span>|</span><span class="z-l-3 z-d-6">sort</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">t</span><span class="z-l-3 z-d-6">$&#39;</span><span class="z-l-5 z-d-5">\t</span><span class="z-l-3 z-d-6">&#39;</span><span class="z-l-5 z-d-5"> -</span><span class="z-l-5 z-d-5">k2,2</span></kbd><span class="cursor"></span>
<span class="output">62418&#9;/
19873&#9;/Applications
12507&#9;/Applications/Xcode.app
12506&#9;/Applications/Xcode.app/Contents
9861&#9;/Applications/Xcode.app/Contents/Developer
3214&#9;/Library
1408&#9;/Library/Developer
1852&#9;/opt
1850&#9;/opt/homebrew
29702&#9;/Users
29655&#9;/Users/paul
4381&#9;/Users/paul/Downloads
1936&#9;/Users/paul/Downloads/gopro-export.zip
11204&#9;/Users/paul/Library
3958&#9;/Users/paul/Library/Caches
6127&#9;/Users/paul/Library/Containers
12017&#9;/Users/paul/Movies
11406&#9;/Users/paul/Movies/GoPro
2283&#9;/Users/paul/Movies/GoPro/GX010042.MP4
2190&#9;/Users/paul/Movies/GoPro/GX010043.MP4
<span class="prompt">paul@MacBook ~ % </span><span class="cursor"></span></span></samp></pre>
    </figure>
</details>

<pre data-file="bashoneliners.sh" data-lines="8-11"></pre>

<details>
    <summary>See it run</summary>

    <figure class="terminal tsv-to-csv" aria-label="Animation: a TSV file shown in a Mac's Terminal, then the command typed in, and the same file printed as CSV">
        <figcaption>paul &mdash; -zsh &mdash; 80&times;24</figcaption>

        <pre><samp><span class="prompt">paul@MacBook ~ % </span><kbd><span class="z-l-3 z-d-6">cat</span><span class="z-l-4 z-d-4"> jumpers.tsv</span></kbd><span class="cursor"></span>
<span class="output">name&#9;jumps&#9;canopy
Ann Smith&#9;412&#9;Safire 4 129
Bob "Bobby" Jones&#9;87&#9;Crossfire 3 109
<span class="prompt">paul@MacBook ~ % </span><kbd><span class="z-l-3 z-d-6">sed</span><span class="z-l-3 z-d-6"> &#39;</span><span class="z-l-4 z-d-4">s/&quot;/&quot;&quot;/g;s/</span><span class="z-l-3 z-d-6">&#39;</span><span class="z-l-3 z-d-6">$&#39;</span><span class="z-l-5 z-d-5">\t</span><span class="z-l-3 z-d-6">&#39;</span><span class="z-l-3 z-d-6">&#39;</span><span class="z-l-4 z-d-4">/&quot;,&quot;/g;s/^/&quot;/;s/$/&quot;/</span><span class="z-l-3 z-d-6">&#39;</span><span> &lt;</span><span class="z-l-4 z-d-4">jumpers.tsv</span></kbd><span class="cursor"></span>
<span class="output">"name","jumps","canopy"
"Ann Smith","412","Safire 4 129"
"Bob ""Bobby"" Jones","87","Crossfire 3 109"
<span class="prompt">paul@MacBook ~ % </span><span class="cursor"></span></span></span></samp></pre>
    </figure>
</details>
