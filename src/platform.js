'use strict';
let db={},audio,soundEnabled=true,frozen=false,loaded=false,timer,active,language
let writing=false,dirty=false
const art=Array.from({length:108},(_,i)=>'assets/'+i+'.webp')
function read(k){
 let v=db[k]
 if(typeof k==='number'&&(!Number.isSafeInteger(v?.moves)||v.moves<k||!Number.isSafeInteger(v.s)||v.s<0))return null
 return v
}
let failed=false
function storageNotice(){
 let el=document.querySelector('#notice')
 el.hidden=loaded&&!failed
 el.textContent=['Progress not synced','Прогресс не синхронизирован','Progreso sin sincronizar'][language]
}
function save(k,v){db[k]=v;flush();return loaded}
async function flush(){
 if(!loaded)return
 dirty=true
 if(frozen||writing)return
 writing=true
 try{
 while(dirty&&!frozen){
 dirty=false
 db.version=1;await storeData(JSON.stringify(db));failed=false
 }
 }catch{dirty=true;failed=true}finally{writing=false;if(!frozen)storageNotice()}
}
function quiet(){
 if(audio){audio.close().catch(()=>{});audio=null}
}
function suspend(){
 active?.checkpoint();frozen=true;clearInterval(timer);quiet()
 document.body.inert=true
 document.body.classList.add('stop')
 document.getAnimations?.().forEach(a=>a.pause())
}
function resume(){
 frozen=false;document.body.inert=false
 document.body.classList.remove('stop')
 document.getAnimations?.().forEach(a=>{if(a.playState==='paused')a.play()})
 if(active){storageNotice();active.resume();if(dirty)flush()}
}
function languageIndex(tag){return Math.max(0,['en','ru','es'].indexOf(String(tag).toLowerCase().split(/[-_]/)[0]))}
async function start(){
 const [tag]=await Promise.all([locale().catch(()=> 'en'),loadData().then(raw=>{
 try{
 const obj=JSON.parse(raw||'{}')
 if(obj&&typeof obj==='object'&&!Array.isArray(obj)&&(!obj.version||obj.version===1)){db=obj;loaded=true}
 }catch{}
 }).catch(()=>{})])
 language=[0,1,2].includes(db.lang)?db.lang:languageIndex(tag)
 render()
 document.querySelector('#loading').remove()
 document.querySelector('main').hidden=false
 requestAnimationFrame(()=>ready())
}
function render(){
 clearInterval(timer)
 document.documentElement.lang=['en','ru','es'][language]
 document.querySelector('main').innerHTML=views[language]
 active=makeGame(language);storageNotice()
 if(!frozen)active.resume()
}
