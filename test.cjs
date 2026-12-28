// Run the browser script against minimal stand-ins for the DOM.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const elements = {};
let now=0, callback=null;
const performance={now:()=>now};
function setInterval(fn){ assert.equal(callback,null); callback=fn; return 1; }
function clearInterval(){ callback=null; }
function advance(ms){ now+=ms; if(callback) callback(); }
const localStorage = {getItem(){return null},setItem(){}};
function element(){
  return {style:{}, classList:{toggle(name,on){this[name]=on;}}, setAttribute(){}, append(){},
    addEventListener(){}, showModal(){this.open=true}};
}
const document = {
  getElementById: id => elements[id] ??= element(),
  createElement: element, querySelector: ()=>null,
  addEventListener(type,fn){this[type]=fn}
};
eval(fs.readFileSync(__dirname+'/dist/grids.js','utf8')+fs.readFileSync(__dirname+'/dist/game.js','utf8')+`
const layouts=[];
function enumerate(prefix,remaining){
  if(prefix.length===4){
    const layout=prefix.join('')+' ';
    const down=columns.map(line=>line.map(i=>layout[i]).join('').trim());
    if(down.sort().join()===remaining.join()) layouts.push(layout);
    return;
  }
  for(const word of remaining){
    if(word.length===(prefix.length===3?3:4))
      enumerate([...prefix,word],remaining.filter(w=>w!==word));
  }
}
// Compare every visible permutation with the states reached by corner slides.
function permutations(text){
  if(!text) return [''];
  return [...text].flatMap((letter,i) =>
    permutations(text.slice(0,i)+text.slice(i+1)).map(rest=>letter+rest));
}
function checkCorner(layout){
  const goal=[10,11,14,15].map(i=>layout[i]).join('');
  assert.ok(new Set(goal.trim()).size<=2,layout);
  const reached=new Set([goal]);
  for(const state of reached){
    const gap=state.indexOf(' ');
    // In a row-major 2x2, flip the column bit or the row bit.
    for(const i of [gap^1,gap^2]){
      const next=[...state];
      [next[gap],next[i]]=[next[i],next[gap]];
      reached.add(next.join(''));
    }
  }
  assert.deepEqual(reached,new Set(permutations(goal)),layout);
}
const wordSets=new Set();
const dictionary=new Set(fs.readFileSync(__dirname+'/words.txt','utf8').toUpperCase().trim().split('\\n'));
assert.equal(grids.length,300);
let previous=[];
for(let k=0;k<grids.length;k++){
  assert.equal(current,k);
  assert.equal(new Set(targets).size,8);
  assert.ok(targets.every(w=>dictionary.has(w) && !previous.includes(w)));
  previous=targets;
  wordSets.add(targets.join());
  layouts.length=0;
  enumerate([],targets);
  assert.ok(new Set(solution.trim()).size>=8);
  for(const other of wordSets){
    if(other!==targets.join()) assert.ok(other.split(",").filter(w=>targets.includes(w)).length<=5);
  }
  assert.deepEqual(layouts.sort(),[solution,transpose].sort());
  // A gap before the final letter breaks the short word. A crossing
  // word can still colour individual tiles, but never the corner.
  for(const line of [rows[3],columns[3]]){
    const word=line.slice(0,3).map(i=>solution[i]).join('');
    const label=labels[targets.indexOf(word)];
    order=positions.slice();
    render();
    assert.ok(label.classList.found);
    for(let i=2;i>=0;i--){
      swap(line[i],line[i+1]);
      render();
      assert.equal(label.classList.found,false);
      assert.equal(tiles[order[15]].classList.done,false);
    }
    // Place a complete four-letter target in the three-letter slot.
    order=positions.slice();
    line.forEach((cell,i)=>swap(cell,order.indexOf(i)));
    render();
    assert.equal(tiles[order[15]].classList.done,false,'corner coloured in puzzle '+(k+1));
  }
  for(let n=0;n<5;n++){
    scramble();
    assert.equal(order[15],15);
    assert.equal(get('count').textContent,'0 / 8');
    for(const goal of layouts)
      assert.ok(positions.filter(i=>solution[order[i]]!==goal[i]).length>=11);
    const saved=order.slice();
    tiles[order[0]].onclick();
    assert.deepEqual(order,saved);
    for(const step of [1,4]){
      for(const distance of [2,3]){
        const target=15-distance*step;
        tiles[order[target]].onclick();
        assert.equal(order[target],15);
        for(let j=15;j>target;j-=step) assert.equal(order[j],saved[j-step]);
        assert.equal(historyStack.length,1);
        get('undo').onclick();
        assert.deepEqual(order,saved);
      }
    }
    document.keydown({key:'ArrowLeft',preventDefault(){}});
    assert.deepEqual(saved,order);
    document.keydown({key:'ArrowRight',preventDefault(){}});
    assert.equal(order[14],15);
    get('undo').onclick();
    assert.deepEqual(saved,order);
    tiles[order[11]].onclick();
    assert.equal(order[11],15);
    board.onpointerdown({isPrimary:true,clientX:10,clientY:200});
    board.onpointerup({clientX:10,clientY:100});
    assert.deepEqual(saved,order);
  }
  for(const layout of layouts){
    checkCorner(layout);
    order=layout===solution?positions.slice():columns.flat();
    swap(15,14);
    render();
    slide(-1);
    assert.ok(won && get('win').open);
    assert.equal(get('count').textContent,'8 / 8');
  }
  get('new').onclick();
}
assert.equal(current,0);
assert.equal(wordSets.size,300);
assert.ok(targets.every(w=>!previous.includes(w)));
// Clock starts only on a legal move, including a multi-tile tap.
move(0);
advance(5000);
assert.equal(get('timer').textContent,'00:00');
move(12);
advance(61250);
get('undo').onclick();
advance(1000);
assert.equal(get('timer').textContent,'01:02');
order=positions.slice();
swap(15,14);
slide(-1);
advance(10000);
assert.equal(get('timer').textContent,'01:02');
assert.match(get('result').textContent,/01:02/);
get('undo').onclick();
advance(2000);
assert.equal(get('timer').textContent,'01:04');
get('shuffle').onclick();
advance(5000);
assert.equal(get('timer').textContent,'00:00');
slide(1);
advance(3601000);
assert.equal(get('timer').textContent,'60:01');
get('new').onclick();
advance(5000);
assert.equal(get('timer').textContent,'00:00');
assert.equal(callback,null);
console.log('Verified timer start, finish, undo, shuffle and new grid.');
console.log('Verified 300 grids, all corner permutations in both solutions, 1500 shuffles and controls.');
`);
