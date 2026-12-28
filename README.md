# Wordslide

Open dist/index.html directly or serve the two files in dist/ together. No build, external fonts, dependencies or network requests are required. Run `node test.cjs` for the logic checks.

Slide a letter towards the empty space with an arrow key or swipe, or tap a neighbouring letter. Complete all eight target words at once. Help includes a possible layout. Undo reverses one move. Refresh and Shuffle both start a new game with the same word set.

The puzzle is stored as a 16-character row-major string in dist/game.js. The last character is a space. This set has exactly two valid solutions, related by transposition. Shuffling uses legal moves, returns the gap to the corner and rejects arrangements with a completed target or fewer than eleven misplaced letters against either solution. Each move relocates just one letter, so eleven is a lower bound, not an estimate of the optimal solution length.

## Daily Jekyll build

For a new public GitHub repository, commit README.md, test.cjs and dist/ on main. The following assumes fred-cook/wordslide. Once that repository exists, insert these steps before “Build Jekyll site” in website/.github/workflows/jekyll-gh-pages.yml. The existing schedule will pull the current game into /wordslide/ on every build.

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
