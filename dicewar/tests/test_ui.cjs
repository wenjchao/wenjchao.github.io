/* Source-level frontend checks. No browser, screenshots or visual-QA claims. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const {execFileSync} = require('child_process');
const root = path.resolve(__dirname, '..');
const python = process.env.DICEWARS_TEST_PYTHON || 'python3';
const fixture = JSON.parse(execFileSync(python, ['-c', `
import json
from dicewars import Session, RandomAgent, HTML
s=Session(['human']*4,42,24)
initial=s.view()
agent=RandomAgent(21)
s.act(s.env.current_player,s.env.legal_actions()[1])
first=s.view()
s.act(s.env.current_player,0)
supply=s.view()
for _ in range(18):
 if s.env.done: break
 s.act(s.env.current_player,agent.act(s.env.observe()))
final=s.view()
saved=s.save()
controllers=s.controllers[:]
controllers[s.env.current_player]='original'
ai=s.command('/api/controllers',{'game_id':s.game_id,'revision':s.revision,'controllers':controllers})
human=s.command('/api/controllers',{'game_id':s.game_id,'revision':s.revision,'controllers':['human']*4})
print(json.dumps({'initial':initial,'first':first,'supply':supply,'final':final,'save':saved,'ai':ai,'human':human,'html':HTML}))
`], {cwd: root, encoding: 'utf8'}));

const script = fixture.html.split('<script>')[1].split('</script>')[0];
const ids = [...fixture.html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, 'HTML IDs must be unique');
for (const match of script.matchAll(/\$\('([^']+)'\)/g)) {
  assert(ids.includes(match[1]), 'Missing static HTML id: ' + match[1]);
}
const elements = new Map();
let width = 840;
const drawOps = [];
const ctx = new Proxy({}, {
  get(target, key) { return target[key] || (target[key] = (...args) => drawOps.push([key, args])); },
  set(target, key, value) { target[key] = value; return true; }
});
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    id, value: id === 'seatOwner' ? 'all' : '', options: [], style: {}, listeners: {},
    classList: {toggle(){}, add(){}, remove(){}},
    addEventListener(event, callback) { this.listeners[event] = callback; },
    getContext() { return ctx; },
    getBoundingClientRect() { return {left:0,top:0,width,height:width}; },
    querySelectorAll() { return []; }, click(){},
  });
  return elements.get(id);
}
const sandbox = {
  document: {getElementById:element,addEventListener(){},querySelector(){return null;}},
  window: {devicePixelRatio:2},
  ResizeObserver: class {observe(){}},
  performance: {now:()=>100}, requestAnimationFrame(){}, setTimeout(){},
  fixture, assert, console
};
vm.createContext(sandbox);
// Do not start timers or network traffic in a source-level test.
vm.runInContext(script.replace('poll();requestAnimationFrame(frame);',''),sandbox);
vm.runInContext('accept(fixture.initial,false);',sandbox);
for (const size of [840,520,320]) {
  width = size;
  sandbox.testWidth = size;
  vm.runInContext(`
    draw(100);
    diceHitboxes=[]; // Geometry picking isolated from overlaid dice sprites.
    geometry.centers.forEach(([x,y],id)=>assert.equal(hit(x*testWidth/840,y*testWidth/840),id));
  `,sandbox);
}
vm.runInContext(String.raw`
  function expectStatistics(expected) {
    const rows=[...$('statisticsBody').innerHTML.matchAll(/<tr data-player="(\d+)"[^>]*>(.*?)<\/tr>/g)];
    assert.equal(rows.length,expected.length,'Every player keeps a statistics row');
    rows.forEach(([_,id,html],index)=>{
      assert.equal(Number(id),expected[index].id);
      const values=[...html.matchAll(/<td>(\d+)<\/td>/g)].map(m=>Number(m[1]));
      const s=expected[index];
      assert.deepEqual(values,[s.territories,s.dice,s.destroyed_dice,s.lost_dice,s.gained_dice,s.cluster,s.stock],'Displayed statistics match Python engine');
    });
  }
  draw(100);
  expectStatistics(fixture.initial.stats);
  assert.equal(diceHitboxes.length,fixture.initial.observation.territory_count);
  assert(drawBoard && drawBattle && cube && stack);
  assert.equal(COLORS.join(','),'#b37ffe,#b3ff01,#009302,#ff7ffe,#ff7f01,#b3fffe,#ffff01,#ff5858');
  accept(fixture.first,true);
  expectStatistics(fixture.first.stats); // No draw/frame or animation completion required.
  assert.equal(animation.event.type,'attack');
  assert.deepEqual(animation.before.dice,fixture.initial.observation.dice);
  assert.equal(canPlay(),false);
  draw(200);
  expectStatistics(fixture.first.stats); // Old battle board cannot overwrite current totals.
  const endAt=100+fixture.first.config.presentation.roll_ms+fixture.first.config.presentation.hold_ms;
  assert(endAt-100<=500,'Default battle animation stays below half a second');
  draw(endAt-1);
  assert(animation);
  draw(endAt);
  assert.equal(animation,null);
  expectStatistics(fixture.first.stats);
  accept(fixture.supply,true);
  expectStatistics(fixture.supply.stats);
  assert.equal(animation.event.type,'end_turn');
  draw(100+fixture.supply.config.presentation.supply_ms);
  expectStatistics(fixture.supply.stats);
  draw(100+animation.duration);
  expectStatistics(fixture.supply.stats);
  accept(fixture.final,false);
  expectStatistics(fixture.final.stats);
  accept(fixture.final,false);
  expectStatistics(fixture.final.stats); // Repeated polls must not accumulate totals again.
  replay={data:fixture.save,observation:null};
  showReplay(fixture.save.history.length);
  expectStatistics(fixture.final.stats);
  assert.deepEqual(replay.observation.owners,fixture.final.observation.owners);
  assert.deepEqual(replay.observation.dice,fixture.final.observation.dice);
  assert.deepEqual(replay.observation.stock,fixture.final.observation.stock);
  draw(100);
  expectStatistics(fixture.final.stats);
  showReplay(0);
  expectStatistics(fixture.initial.stats);
  assert.deepEqual(replay.observation.owners,fixture.initial.observation.owners);
  assert.deepEqual(replay.observation.dice,fixture.initial.observation.dice);
  draw(100);
  expectStatistics(fixture.initial.stats);
  assert.equal($('statisticsCaption').textContent,'各玩家統計 · 回放第 0 步');
  assert.deepEqual(replay.observation.destroyed_dice,[0,0,0,0]);
  assert.deepEqual(replay.observation.gained_dice,[0,0,0,0]);
  assert.deepEqual(replay.observation.lost_dice,[0,0,0,0]);
  const legacySave=JSON.parse(JSON.stringify(fixture.save));
  delete legacySave.initial.destroyed_dice;delete legacySave.initial.gained_dice;
  delete legacySave.initial.lost_dice;
  replay.data=legacySave;showReplay(legacySave.history.length);
  expectStatistics(fixture.final.stats); // Old logs reconstruct both cumulative columns.
  showReplay(0);
  const winnerBoard={...replay.observation,owners:replay.observation.owners.map(()=>0),terminated:true,winner:0};
  renderStatistics(winnerBoard);
  assert.equal(($('statisticsBody').innerHTML.match(/已淘汰/g)||[]).length,3);
  assert($('statisticsBody').innerHTML.includes('勝利'));
  assert.equal(canPlay(),false);
  replay=null;accept(fixture.initial,false);
  assert.equal(live.revision,fixture.final.revision);
  accept(fixture.final,false);
  expectStatistics(fixture.final.stats); // Returning from replay restores current totals immediately.
  accept(fixture.initial,false);
  expectStatistics(fixture.final.stats); // Stale responses cannot roll totals back.
  live.phase='preview';assert.equal(canPlay(),false);
  live.phase='title';draw(100);assert.equal(canPlay(),false);
`,sandbox);
assert(drawOps.some(([name])=>name==='ellipse'),'Isometric dice pips rendered');
assert(drawOps.some(([name])=>name==='fillText'),'Canvas text rendered');
vm.runInContext(`
  selected=0;watchingAfterDefeat=true;
  accept(fixture.ai,false);
  assert.equal(canPlay(),false);
  assert.equal(selected,null);
  assert.equal(watchingAfterDefeat,false);
  assert.deepEqual(live.observation,fixture.final.observation);
  expectStatistics(fixture.final.stats);
  accept(fixture.human,false);
  assert.equal(canPlay(),true);
  $('seatOwner').value=String((live.observation.current_player+1)%live.observation.players);
  assert.equal(canPlay(),false,'Takeover preserves this window seat restriction');
  $('seatOwner').value='all';
  assert.equal(canPlay(),true);
`, sandbox);

// Exercise the actual button handler and command body with a fake HTTP transport.
sandbox.fetch = async (url, options) => {
  assert.equal(url, '/api/controllers', 'Takeover must never create a new board');
  const body = JSON.parse(options.body);
  assert.equal(body.game_id, fixture.final.game_id);
  assert.equal(body.controllers.length, 4);
  const response = JSON.parse(JSON.stringify(fixture.human));
  response.revision = body.revision + 1;
  response.controllers = body.controllers;
  response.config.controllers = body.controllers;
  return {ok:true, json:async()=>response};
};
vm.runInContext(`(async()=>{
  const p=live.observation.current_player;
  let closes=0;
  $('settings').close=()=>{closes++;};
  $('controllers').querySelectorAll=()=>[{value:'human'},{value:'human'}];
  const revision=live.revision;
  await $('applyControllers').onclick();
  assert.equal(live.revision,revision,'Player count mismatch cannot submit');
  assert.equal(closes,0);
  assert($('settingsMessage').textContent.includes('維持玩家數'));
  $('controllers').querySelectorAll=()=>live.controllers.map((c,i)=>({value:i===p?'original':c}));
  selected=live.observation.owners.indexOf(p);
  await $('applyControllers').onclick();
  assert.equal(closes,1);
  assert.equal(live.controllers[p],'original');
  assert.equal(canPlay(),false);
  assert.equal(selected,null);
  expectStatistics(fixture.final.stats);
  $('controllers').querySelectorAll=()=>live.controllers.map(()=>({value:'human'}));
  await $('applyControllers').onclick();
  assert.equal(closes,2);
  assert.equal(canPlay(),true);
  assert.deepEqual(live.observation,fixture.final.observation);
})()`, sandbox).then(()=>{
  console.log('PASS: IDs, syntax, palette, geometry at 3 sizes, dice rendering, battle timing, immediate statistics/replay, phase/stale gating; mid-game human/AI switching, seat restriction, button request and player-count guard. Not visual QA.');
}).catch(error=>{ console.error(error); process.exitCode=1; });
