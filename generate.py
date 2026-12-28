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

groups = {}
for grid in layouts():
    key = tuple(sorted(lines(grid)))
    if len(set(key))==8 and len(set(grid))>=8:
        groups.setdefault(key,[]).append(grid)
choices = [pair[0] for pair in groups.values() if len(pair)==2]
print(len(choices))
rng=random.Random(2048)
rng.shuffle(choices)
chosen=['PLAYLOREUSESSEA']
bank = {g:set(lines(g)) for g in choices}
previous = set(lines(chosen[0]))
first = previous
counts = Counter(previous)
while len(chosen)<300:
    allowed = (g for g,targets in bank.items()
               if len(targets & previous)==0 and
               (len(chosen)<299 or not targets & first))
    grid = min(allowed, key=lambda g: sum(counts[w] for w in bank[g]))
    previous = bank[grid]
    counts.update(previous)
    chosen.append(grid)
    bank = {g:t for g,t in bank.items() if len(t & previous)<=5}
print(len(chosen), len(counts), counts.most_common(5))
Path('dist/grids.js').write_text('const grids = '+json.dumps(chosen,indent=2)+';\n')
