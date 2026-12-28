# Wordslide

Open dist/index.html directly or serve the entire dist/ directory. Fonts and licences are included. No build or external services are required.

Tap any letter in the gap's row or column. Each tile between the chosen letter and the gap slides along with it. The whole slide counts as one move and Undo reverses it. Arrow keys and swipes slide one tile. Complete all eight target words simultaneously with the gap at bottom right. Help includes a possible layout.

The timer starts on the first legal slide and stops when you solve the puzzle. Undoing a win resumes the timer. Shuffle, New grid and refresh reset it.

New grid advances through 300 numbered puzzles before returning to 001. The browser remembers the puzzle number when local storage is available. Refresh or Shuffle reshuffles the current puzzle and clears its move history.

## Generating puzzles

Run `python3 generate.py` from the repository root and then `node test.cjs`.
Commit the generated `dist/grids.js` alongside any generator or dictionary
changes. The browser only needs the files in `dist/`.

### Finding word grids

1. Read `words.txt`, uppercase and deduplicate it, then separate three-letter
   and four-letter words. Each grid needs six four-letter words and two
   three-letter words. The final row and column end at the blank.
2. Build the first three rows one at a time. Each new letter must extend
   its column to a prefix of a dictionary word of the right length. The
   generator represents possible rows as bits in an integer. Intersecting
   the four column masks gives all rows worth trying at once.
3. After three rows, the last column is complete. Try the possible final
   letters of columns one to three. Keep combinations that also spell a
   three-letter word across the bottom.
4. Require eight distinct words and at least eight distinct letters. Group
   layouts by their sorted eight words. Transposing a grid always produces
   another solution. Keep groups with exactly those two layouts, checking
   the group size before applying the corner rule.

### Why the corner rule works

For example, puzzle 012 in this edition has these rows and columns.

```
C O L A     C U B E
U P O N     O P E N
B E A D     L O A D
E N D _     A N D _
```

The bottom-right square contains A, D, D and the blank in both layouts.
Taking the blank around the square once cycles the other three letters.
With two Ds, the three rotations cover every visible ordering when the
blank is back in its corner. If it starts elsewhere, slide it back within
the square first. With three different letters, the same rotations would
only reach three of the six orderings.

The generator checks positions 10, 11 and 14 (counting from zero) for a
repeated letter. Once the other twelve cells match a solution, the final
square can always be solved without disturbing them. This guarantee does
not apply if you leave a different region until last.

### Selecting and playing the set

The current 1,640 words yield 4,429 pairs before the corner check, then
676 eligible puzzles. A seeded shuffle breaks ties reproducibly. At each
step the generator picks an eligible grid with the lowest total prior
usage of its words. No two selected puzzles share more than five words.
Neighbours share none, including puzzles 300 and 001. The published set
uses 674 distinct words. Changing the dictionary can renumber puzzles.

Each saved string contains 15 letters in row order. The game appends the
blank, derives the target words and accepts either layout. Shuffle walks
from a solution using legal moves, avoiding immediate reversals. It tries
to return to the corner after at least 30 slides and retries if necessary.
It rejects a repeated starting board, any completed target or fewer than
11 misplaced letters against either solution. This bounds the minimum
at four taps because each tap can move up to three tiles. It does not
measure the shortest solution.

The test suite enumerates the solutions independently, compares all
visible corner permutations with those reachable by legal corner slides,
and checks 1,500 shuffles, game controls and word variety.

## Website

The website's Pages workflow copies `dist/` from the public
`fred-cook/wordslide` main branch to `/wordslide/` on each build.
Publish game updates by pushing the updated `dist/` files to this
repository's main branch. No website commit is needed.
