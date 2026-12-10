/* Optional native Canvas rendering for graphics review; not a browser screenshot.
   Requires development-only @napi-rs/canvas. The game itself stays stdlib-only. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const {execFileSync}=require('child_process');
const {createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs','previews');fs.mkdirSync(out,{recursive:true});
const fixture=JSON.parse(execFileSync('python3',['-c',`
import json
from dicewars import Session, HTML
s=Session(['human']*6,42,30,map_style='original')
initial=s.view()
a=max(s.env.legal_actions()[1:],key=lambda a:s.env.dice[(a-1)//s.env.n])
s.act(s.env.current_player,a)
print(json.dumps({'html':HTML,'initial':initial,'attack':s.view()}))
`],{cwd:root,encoding:'utf8'}));
const canvas=createCanvas(840,840),elements=new Map();
const el=id=>{if(!elements.has(id))elements.set(id,{value:id==='seatOwner'?'all':'',options:[],style:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},getContext:()=>canvas.getContext('2d'),getBoundingClientRect:()=>({left:0,top:0,width:840,height:840}),querySelectorAll:()=>[]});return elements.get(id);};
const env={document:{getElementById:el,addEventListener(){},querySelector:()=>null},window:{devicePixelRatio:1},ResizeObserver:class{observe(){}},performance:{now:()=>100},requestAnimationFrame(){},setTimeout(){},fixture};
vm.createContext(env);
vm.runInContext(fixture.html.split('<script>')[1].split('</script>')[0].replace('poll();requestAnimationFrame(frame);',''),env);
vm.runInContext('accept(fixture.initial,false);draw(100);',env);
fs.writeFileSync(path.join(out,'map.png'),canvas.toBuffer('image/png'));
vm.runInContext('accept(fixture.attack,true);draw(400);',env);
fs.writeFileSync(path.join(out,'battle.png'),canvas.toBuffer('image/png'));
vm.runInContext(`ctx.clearRect(0,0,840,840);ctx.fillStyle='#fff';ctx.fillRect(0,0,840,840);geometry.scale=1;
for(let p=0;p<8;p++){text(p+1,52+p*104,24,18,'#333','center');cube(52+p*104,83,67,COLORS[p]);stack(52+p*104,224,8,p,p);}`,env);
const palette=createCanvas(840,255);palette.getContext('2d').drawImage(canvas,0,0);
fs.writeFileSync(path.join(out,'dice.png'),palette.toBuffer('image/png'));
console.log(out);
