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

    <figure>
        <img src="projects/signature/how-it-works.svg" alt="A chart of the two polynomials for x from 0 to 10, with each whole number of x marked with the character it prints, spelling Paul Beard and a newline, above a table of each value, its integer and its character." width="720" height="590">
    </figure>
</details>
