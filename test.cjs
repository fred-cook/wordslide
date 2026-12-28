// Run the browser script against minimal stand-ins for the DOM.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const elements = {};
function element(){
  return {style:{}, classList:{toggle(){}}, setAttribute(){}, append(){},
    addEventListener(){}, showModal(){this.open=true}};
}
const document = {
  getElementById: id => elements[id] ??= element(),
  createElement: element, querySelector: ()=>null,
  addEventListener(type,fn){this[type]=fn}
};
eval(fs.readFileSync(__dirname+'/dist/game.js','utf8')+`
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
enumerate([],targets);
assert.deepEqual(layouts.sort(),[solution,transpose].sort());
for(let n=0;n<500;n++){
  scramble();
  assert.equal(order[15],15);
  assert.equal(get('count').textContent,'0 / 8');
  for(const goal of layouts)
    assert.ok(positions.filter(i=>solution[order[i]]!==goal[i]).length>=11);
  const saved=order.slice();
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
  order=layout===solution?positions.slice():columns.flat();
  swap(15,14);
  render();
  slide(-1);
  assert.ok(won && get('win').open);
  assert.equal(get('count').textContent,'8 / 8');
}
console.log('Verified both solutions, 500 shuffles and tile controls.');
`);
