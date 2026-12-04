+++
render = false

[extra]
code = [
    { file = "signature.c", language = "c" },
    { file = "polynomials.wl", language = "wolfram" },
]
+++

<p>This C program prints my name.</p>

<pre data-file="signature.c"></pre>

<details>
<summary>How it works</summary>

<p>
    The program computes the character codes of my name with two polynomials, one for "Paul " and one for "Beard", found with these Wolfram Alpha queries:
</p>

<pre data-file="polynomials.wl"></pre>

<p>
    The brackets, as in <code>int(main)()</code>, let it do without any whitespace.
</p>
</details>
