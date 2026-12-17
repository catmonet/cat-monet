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
const vm=require('node:vm')
const next=()=>new Promise(r=>setImmediate(r))
async function boot(saved,locale='en',fail=false){
 let writes=[]
 const context={window,document,ytgame,requestAnimationFrame,performance,setInterval,clearInterval,innerWidth}
 ytgame.game.loadData=async()=>{if(fail)throw Error();return saved}
 ytgame.game.saveData=async v=>{writes.push(JSON.parse(v));assert(Buffer.byteLength(v)<65536)}
 ytgame.system.getLanguage=async()=>locale
 vm.runInNewContext(source,context)
 await next()
 return writes
}
;(async()=>{
 let out=await boot('', 'de-DE')
 assert.equal(document.documentElement.lang,'en')
 const cards=els.section.children
 cards[0].onclick()
 cards.find(x=>x!==cards[0]&&x.cat===cards[0].cat).onclick()
 await next()
 const prior=out.at(-1)
 assert.equal(prior.round.moves,1)
 assert.equal(prior.round.owners.filter(id=>id>=0).length,2)
 let restored=await boot(JSON.stringify(prior),'ru-RU')
 assert.equal(document.documentElement.lang,'ru')
 assert.equal(els['#pairs'].textContent,'1 / 50')
 assert.deepEqual(els.section.children.map(x=>x.cat),prior.round.deck)
 assert.equal(els['#title'].textContent,'Пауза')
 hooks.pause();hooks.resume()
 let fail=await boot('', 'es',true)
 els.section.children[0].onclick()
 await next()
 assert.equal(fail.length,0)
 assert.equal(els['#notice'].hidden,false)
 console.log('Round trip and failed load OK')
})()
