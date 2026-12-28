from itertools import product
from pathlib import Path
import random, json
from collections import Counter

words = sorted(set(Path('words.txt').read_text().upper().split()))
short = {w for w in words if len(w)==3}
long = [w for w in words if len(w)==4]
# Each bit identifies a candidate row compatible with a column prefix.
masks = {}
for j in range(4):
    for n in range(3):
        valid = {}
        for word in (long if j<3 else short):
            valid.setdefault(word[:n],set()).add(word[n])
        bits = {}
        for i,w in enumerate(long):
            bits[w[j]]=bits.get(w[j],0) | (1<<i)
        for prefix, chars in valid.items():
            masks[j,prefix]=sum(bits.get(c,0) for c in chars)
tails = {}
for word in long:
    tails.setdefault(word[:3], []).append(word[-1])

def layouts(rows=()):
    if len(rows)==3:
        for end in product(*(tails.get(''.join(col),[]) for col in list(zip(*rows))[:3])):
            if ''.join(end) in short:
                yield ''.join(rows+end)
        return
    mask = (1<<len(long))-1
    for j in range(4):
        mask &= masks.get((j,''.join(r[j] for r in rows)),0)
    while mask:
        bit = mask & -mask
        mask ^= bit
        w = long[bit.bit_length()-1]
        if w not in rows:
            yield from layouts(rows+(w,))

def lines(grid):
    return [grid[i:i+4] for i in range(0,16,4)] + [grid[i::4] for i in range(4)]

def easy_corner(grid):
    # The last cell is the implied blank. The other three must include a pair.
    return len({grid[10], grid[11], grid[14]}) <= 2


def candidates():
    # Group before filtering the corner so no extra solution goes undetected.
    groups = {}
    for grid in layouts():
        key = tuple(sorted(lines(grid)))
        if len(set(key)) == 8 and len(set(grid)) >= 8:
            groups.setdefault(key, []).append(grid)
    pairs = [pair for pair in groups.values() if len(pair) == 2]
    choices = [pair[0] for pair in pairs if all(map(easy_corner, pair))]
    print(f"{len(pairs)} transpose pairs, {len(choices)} with a repeated corner letter")
    return choices


def select(choices, size=300):
    random.Random(2048).shuffle(choices)
    bank = {grid: set(lines(grid)) for grid in choices}
    chosen = []
    counts = Counter()
    first = set()
    previous = set()
    while len(chosen) < size:
        allowed = (g for g, targets in bank.items()
                   if targets.isdisjoint(previous)
                   and (len(chosen) < size-1 or targets.isdisjoint(first)))
        grid = min(allowed, key=lambda g: sum(counts[w] for w in bank[g]), default=None)
        if grid is None:
            raise ValueError(f"Could only select {len(chosen)} grids. Expand words.txt.")
        previous = bank[grid]
        if not chosen:
            first = previous
        counts.update(previous)
        chosen.append(grid)
        bank = {g: t for g, t in bank.items() if len(t & previous) <= 5}
    print(f"{len(chosen)} puzzles using {len(counts)} distinct words")
    return chosen


if __name__ == "__main__":
    chosen = select(candidates())
    Path("dist/grids.js").write_text("const grids = " + json.dumps(chosen, indent=2) + ";\n")
