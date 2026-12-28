# Wordslide

Open dist/index.html directly or serve the entire dist/ directory. Fonts and licences are included. No build or external services are required.

Tap any letter in the gap's row or column. Each tile between the chosen letter and the gap slides along with it. The whole slide counts as one move and Undo reverses it. Arrow keys and swipes slide one tile. Complete all eight target words simultaneously with the gap at bottom right. Help includes a possible layout.

New grid advances through 300 numbered puzzles before returning to 001. The browser remembers the puzzle number when local storage is available. Refresh or Shuffle reshuffles the current puzzle and clears its move history.

## Generating puzzles

Run `python3 generate.py` from the repository root to regenerate dist/grids.js from words.txt. The generator searches compatible row and column prefixes, groups grids by their eight target words and keeps pairs related by transposition. It prioritises less frequent words and avoids shared words between consecutive puzzles. Each entry contains 15 letters in row order. The game adds the blank.

Shuffles start from a solution and use legal slides. Each starts with the gap in the corner, no completed word and at least 11 misplaced letters against both solutions. Since a tap can now move three tiles, that means at least four taps.

Run `node test.cjs` to check all grids, enumerate solutions and exercise shuffling and controls.

## Daily Jekyll build

For a new public GitHub repository, commit README.md, test.cjs, words.txt, generate.py and dist/ on main. The following assumes fred-cook/wordslide. Once that repository exists, insert these steps before “Build Jekyll site” in website/.github/workflows/jekyll-gh-pages.yml. The existing schedule will pull the current game into /wordslide/ on every build.

```yaml
      - name: Check out Wordslide
        uses: actions/checkout@v4
        with:
          repository: fred-cook/wordslide
          ref: main
          path: _wordslide
          persist-credentials: false

      - name: Prepare Wordslide for Jekyll
        run: |
          mkdir -p wordslide
          cp -R _wordslide/dist/. wordslide/
```

The daily build updates the game files. There is no calendar-based puzzle rotation yet.
