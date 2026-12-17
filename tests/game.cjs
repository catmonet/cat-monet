const assert=require('assert'),els={},db={},localStorage={getItem:k=>db[k],setItem:(k,v)=>db[k]=v},innerWidth=1200,window={},setInterval=()=>{}
function el(){let classes=new Set;return {dataset:{},remove(){},querySelector(){return {}},set innerHTML(v){this.html=v},get innerHTML(){return this.html},value:6,children:[],classList:{remove(){},add:k=>classes.add(k),contains:k=>classes.has(k),toggle(){}},style:{setProperty(){}},setAttribute(){},append(c){this.children.push(c)},replaceChildren(){this.children=[]},close(){},showModal(){}}}
const document={documentElement:el(),body:el(),querySelector:q=>els[q]??=el(),createElement:el}

const source=require('fs').readFileSync('build/youtube/game.js','utf8')
const ytgame={game:{},system:{}}
const requestAnimationFrame=f=>f()
const events=[]
let cloud=''
ytgame.game={firstFrameReady:()=>events.push('frame'),gameReady:()=>events.push('ready'),loadData:async()=>cloud,saveData:async data=>{cloud=data}}
let hooks={}
ytgame.system={onPause:f=>hooks.pause=f,onResume:f=>hooks.resume=f,onAudioEnabledChange:f=>hooks.mute=f,isAudioEnabled:()=>true,getLanguage:async()=>'es-MX'}
const checks=()=>{

assert.equal(new Set(art).size,108)
for(let t of [1,2,3,4])for(let k of [18,32,50]){
 count.value=t;count.onchange();assert.equal(total,t)
 mode.value=k;reset()
 assert(current.every(id=>!historyIds.includes(id)));let list=board.children
 assert.equal(list.length,k*2);assert(list.every(x=>!x.disabled))
 assert.equal(new Set(list.map(x=>x.cat)).size,k)
 function miss(){
 let a=list.find(c=>!c.disabled),b=list.find(c=>!c.disabled&&c.cat!==a.cat)
 a.onclick();b.onclick();assert.equal(phase,'wait');let old=player
 pause();tick();dismiss(closeFn);last-=1700;tick();assert.equal(player,(old+1)%t);
 if(t>1){assert.equal(phase,'handoff');assert(!banner.hidden);a.onclick();assert(!first);last-=1000;tick()}
 assert.equal(phase,'play');assert(banner.hidden);assert(!a.disabled&&!b.disabled)
 }
 for(let r=0;r<t+1;r++)miss()
 let sorted=list.slice().sort((a,b)=>a.cat-b.cat)
 for(let i=0;i<k;i++){
 if(i===k/2&&k===50)miss()
 let old=player;sorted[2*i].onclick();sorted[2*i+1].onclick();assert.equal(old,player);assert.equal(matches,i+1)
 }
 assert.equal(phase,'won');assert.equal(scores.reduce((a,b)=>a+b),k);assert.equal(scores[1%t],t>1&&k===50?25:k)
 console.log(k,$('#title').textContent);dismiss(closeFn)
}
switchMode(false)
for(let k of [4,6,8]){
 mode.value=k;reset();assert(current.every(id=>!historyIds.includes(id)));act.onclick();assert.equal(phase,'study');last-=5100;tick();assert.equal(phase,'play')
 let cards=board.children;assert.equal(cards.length,2*k)
 let a=cards[0],b=cards.find(c=>c.cat!==a.cat);pick(a);pick(b);assert.equal(phase,'wait');pause();let t=elapsed;tick();assert.equal(elapsed,t);dismiss(closeFn);last-=1100;tick();assert(!a.disabled&&!b.disabled)
 cards.slice().sort((x,y)=>x.cat-y.cat).forEach(pick)
 assert.equal(phase,'won');assert.equal(read(k).moves,k+1);dismiss(closeFn)
 console.log(k,'pairs passed')
}
switchMode(true)
for(let round=0;round<100;round++){
 let old=new Set(historyIds)
 if(round)phase='won'
 begin()
 assert.equal(current.length,50)
 assert(current.every(id=>!old.has(id)))
 for(let id of current)assert.equal(board.children.filter(c=>c.cat===id).length,2)
}
console.log('100 rounds passed')

reset();begin()
let card=board.children[0]
card.onclick();board.children.find(x=>x!==card&&x.cat===card.cat).onclick()
assert.equal(matches,1)
let original=board.children.map(c=>c.cat)
reset();restore()
assert.equal(matches,1);assert.deepEqual(board.children.map(c=>c.cat),original);assert(paused)
dismiss(closeFn)
}
const testCode=checks.toString().slice(checks.toString().indexOf('{')+1,-1)
eval(source.replaceAll('restore()\n$(\'#language\')','restore()\n'+testCode+'\n$(\'#language\')')+
`
setImmediate(()=>{
 assert.deepEqual(events,['frame','ready']);assert.equal(language,2)
 hooks.pause();assert(frozen);hooks.resume();assert(!frozen)
 hooks.mute(false);assert(!soundEnabled)
 for (let l of [0,1]){db={};language=l;render()}
 console.log('SDK mock and locales OK')
})`)
