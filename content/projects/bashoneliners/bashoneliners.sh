#!/usr/bin/env bash
# Find large files and directories:
# du sizes everything on this filesystem in MB, sort puts the largest first,
# head keeps the top 100, and the last sort orders them by path.

du -amx /|sort -t$'\t' -k1nr,1|head -100|sort -t$'\t' -k2,2

# Convert TSV files to CSV:
# Double each quote, turn each tab into ",", then quote the start and end of the line.

sed 's/"/""/g;s/'$'\t''/","/g;s/^/"/;s/$/"/'
