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

const views=["\n<div class=left><button class=round id=help aria-label=\"How to play\"></button><button class=round id=best aria-label=\"Best scores\"></button></div>\n<nav><button class=round id=language aria-label=\"Language\">EN</button><button class=round id=restart aria-label=\"New game\"></button></nav>\n<h1>Cat <i>Monet</i></h1>\n<div id=switch><button id=solo>Classic</button><button id=two>Hidden cards</button></div>\n<div id=score></div><div id=handoff hidden role=status></div>\n<div class=bar><div>Pairs <b id=pairs></b></div><div>Moves <b id=moves></b></div><div>Time <b id=time></b></div></div>\n<section aria-label=\"Game board\"></section><div id=zoom></div>\n<footer><label><select aria-label=\"Board size\"><option value=4>Easy · 8</option><option value=6 selected>Normal · 12</option><option value=8>Expert · 16</option></select></label><label id=people><select id=count aria-label=\"Players\"><option value=1>1 player</option><option value=2>2 players</option><option value=3>3 players</option><option value=4>4 players</option></select></label><button class=cta id=action></button></footer>\n<div id=hint role=status></div>\n<small id=notice hidden role=status></small>", "\n<div class=left><button class=round id=help aria-label=\"Правила\"></button><button class=round id=best aria-label=\"Рекорды\"></button></div>\n<nav><button class=round id=language aria-label=\"Язык\">EN</button><button class=round id=restart aria-label=\"Новая партия\"></button></nav>\n<h1>Cat <i>Monet</i></h1>\n<div id=switch><button id=solo>Классика</button><button id=two>Закрытые карты</button></div>\n<div id=score></div><div id=handoff hidden role=status></div>\n<div class=bar><div>Пары <b id=pairs></b></div><div>Ходы <b id=moves></b></div><div>Время <b id=time></b></div></div>\n<section aria-label=\"Игровое поле\"></section><div id=zoom></div>\n<footer><label><select aria-label=\"Размер поля\"><option value=4>Легко · 8</option><option value=6 selected>Средне · 12</option><option value=8>Сложно · 16</option></select></label><label id=people><select id=count aria-label=\"Количество игроков\"><option value=1>1 игрок</option><option value=2>2 игрока</option><option value=3>3 игрока</option><option value=4>4 игрока</option></select></label><button class=cta id=action></button></footer>\n<div id=hint role=status></div>\n<small id=notice hidden role=status></small>", "\n<div class=left><button class=round id=help aria-label=\"Cómo jugar\"></button><button class=round id=best aria-label=\"Récords\"></button></div>\n<nav><button class=round id=language aria-label=\"Idioma\">EN</button><button class=round id=restart aria-label=\"Nueva partida\"></button></nav>\n<h1>Cat <i>Monet</i></h1>\n<div id=switch><button id=solo>Clásico</button><button id=two>Cartas ocultas</button></div>\n<div id=score></div><div id=handoff hidden role=status></div>\n<div class=bar><div>Pares <b id=pairs></b></div><div>Turnos <b id=moves></b></div><div>Tiempo <b id=time></b></div></div>\n<section aria-label=\"Tablero\"></section><div id=zoom></div>\n<footer><label><select aria-label=\"Tamaño del tablero\"><option value=4>Fácil · 8</option><option value=6 selected>Normal · 12</option><option value=8>Difícil · 16</option></select></label><label id=people><select id=count aria-label=\"Jugadores\"><option value=1>1 jugador</option><option value=2>2 jugadores</option><option value=3>3 jugadores</option><option value=4>4 jugadores</option></select></label><button class=cta id=action></button></footer>\n<div id=hint role=status></div>\n<small id=notice hidden role=status></small>"]
function makeGame(lang){switch(lang){
case 0: {
const $=q=>document.querySelector(q), board=$('section'), mode=$('select'), modal=$('dialog'), act=$('#action'), hint=$('#hint')
const names=art.map((_,i)=>'Cat №'+(i+1))
let current=[],historyIds=read('portraits108')
if(!Array.isArray(historyIds)||historyIds.length>50)historyIds=[]
function selectArt(size){
 const available=art.map((_,i)=>i).filter(i=>!historyIds.includes(i))
 return shuffle(available).slice(0,size)
}
function rememberArt(){
 historyIds=current.slice()
 db.portraits108=historyIds
}
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
$('#help').innerHTML=icon('M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.1')
$('#restart').innerHTML=icon('M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6')
$('#best').innerHTML=icon('M6 4h12v5a6 6 0 0 1-12 0ZM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 15v5M7 21h10')
// Audio is owned by the platform bridge.
function chime(...notes){
 if(!soundEnabled||frozen||!window.AudioContext)return
 audio??=new AudioContext();audio.resume().catch(()=>{})
 notes.forEach((f,i)=>{
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11
 o.frequency.value=f;o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.start(t);o.stop(t+.62)
 })
}
let n,phase,first,matches,moves,elapsed,last,remaining,paused=false,closeFn
const format=s=>[Math.floor(s/60),Math.floor(s%60)].map(v=>String(v).padStart(2,'0')).join(':')
const classic=mode.innerHTML;let duel=true,player=0,scores=[],total=1
const zoom=$('#zoom'),count=$('#count'),banner=$('#handoff')
const tones=['#ffcd83','#89e5ef','#ffb9cf','#bbefa2']
const multi=()=>duel&&total>1
function team(){
 if(!multi())return
 scores.forEach((v,i)=>{
 let chip=$('#score').children[i]
 if(chip.dataset.score!=v)chip.innerHTML='Player '+(i+1)+' <b>'+v+'</b>'
 chip.dataset.score=v;chip.classList.toggle('active',i===player)
 })
}
function turn(){return multi()?'Turn · Player '+(player+1):'Flip two cards'}
function passTurn(){
 player=(player+1)%total;team();phase='handoff';remaining=950
 banner.style.setProperty('--tone',tones[player]);banner.textContent='✦ '+turn()+' ✦';banner.hidden=false
 hint.textContent=turn();chime(392,523)
}
function stats(){
 if(duel)team()

 $('#pairs').textContent=matches+' / '+n;$('#moves').textContent=moves;$('#time').textContent=format(elapsed/1000)
}
function layout(){
 let cols=duel?Math.sqrt(n*2):innerWidth<=520&&n!==8?(n===4?2:3):4
 board.style.setProperty('--cols',cols);board.style.setProperty('--ratio',cols*cols/(2*n))
}
window.onresize=layout
function flip(c,show){
 c.disabled=show;c.classList.toggle('open',show)
 c.setAttribute('aria-label','Card '+c.pos+(show?', '+(duel?'Cat '+(c.cat+1):names[c.cat]):', hidden'))
}
function shuffle(a){
 for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function reset(keep=false){
 player=0;scores=Array(total).fill(0);banner.hidden=true
 document.body.classList.toggle('single',!multi())
 $('#score').replaceChildren()
 if(multi())scores.forEach((_,i)=>{let chip=document.createElement('div');chip.style.setProperty('--tone',tones[i]);$('#score').append(chip)})
 zoom.replaceChildren();n=+mode.value;phase='ready';matches=moves=elapsed=0;first=null;layout();stats()
 board.replaceChildren()
 if(!keep)current=selectArt(n)
 let ids=current
 let deck=shuffle(ids.concat(ids))
 deck.forEach((id,i)=>{
 let c=document.createElement('button');c.className='card';c.pos=i+1;c.cat=id
 c.innerHTML='<span><svg viewBox="0 0 120 120"><use href="#back"/></svg></span><img alt="" src="'+art[id]+'">'
 flip(c,!duel);c.onclick=()=>{if(duel&&phase==='ready')begin();pick(c)};board.append(c)
 })
 if(duel){act.textContent='Start';hint.textContent=multi()?'Player 1, flip any two cards':'Flip two cards and remember their positions';return}
 act.textContent='▶  Start';hint.textContent='Press «Start» to shuffle the cards.'
}
function begin(){
 if(duel){
 if(phase==='won')reset()
 rememberArt()
 phase='play';last=performance.now();act.textContent='Ⅱ  Pause';hint.textContent=turn();checkpoint();return
 }
 reset(phase==='ready');rememberArt();phase='study';remaining=5000;last=performance.now();chime(523,659,784)
 act.textContent='Skip';hint.textContent='Memorize the pairs · 5';checkpoint()
}
function hide(){
 for(let c of board.children)flip(c,false)
 phase='play';last=performance.now();act.textContent='Ⅱ  Pause';hint.textContent='Find matching portraits.';chime(440)
}
function tick(){
 if(paused||phase==='ready'||phase==='won')return
 let now=performance.now(),dt=now-last;last=now
 if(phase==='handoff'){
 if((remaining-=dt)<=0){banner.hidden=true;phase='play'}
 return
 }
 if(phase==='study'){
 remaining-=dt
 if(remaining<=0)hide()
 else hint.textContent='Memorize the pairs · '+Math.ceil(remaining/1000)
 return
 }
 elapsed+=dt;stats()
 if(phase==='wait'&&(remaining-=dt)<=0){
 for(let c of board.children)if(!c.classList.contains('done'))flip(c,false)
 phase='play';hint.textContent='Try again.'
 if(duel){zoom.replaceChildren();if(multi())passTurn();else hint.textContent="Try again"}
 }
}

function pick(c){
 if(phase!=='play'||paused||c.disabled)return
 tick();flip(c,true)
 if(duel){
 if(!first)zoom.replaceChildren()
 let pic=document.createElement('img');pic.src=art[c.cat];pic.alt='Cat '+(c.cat+1);zoom.append(pic)
 if(!first){first=c;chime(494);hint.textContent=multi()?turn()+' · find the match':'Find the match';return}
 }
 if(!first){first=c;chime(494);hint.textContent='Where is the matching cat?';return}
 let a=first;first=null;moves++
 if(a.cat===c.cat){
 matches++;a.owner=c.owner=player;a.classList.add('done');c.classList.add('done')
 hint.textContent='Match found!';chime(659,784,988)
 if(duel){
 scores[player]++
 for(let tile of [a,c])tile.style.setProperty('--tone',tones[player])
 hint.textContent=multi()?'Match! Player '+(player+1)+' plays again':'Match found!'
 }
 if(matches===n)win()
 }else{chime(392,330);phase='wait';remaining=duel?1600:1050;hint.textContent=multi()?'No match · next player '+((player+1)%total+1):'Different cats…'}
 stats();checkpoint()
}
function popup(title,body,options,back=()=>{}){
 paused=true;closeFn=back;banner.hidden=true
 if(phase!=='won'&&phase!=='ready')board.style.visibility='hidden'
 $('#title').textContent=title;$('#info').innerHTML=body;$('#buttons').replaceChildren()
 for(let [label,cb] of options){
 let btn=document.createElement('button');btn.textContent=label
 if(!$('#buttons').children.length)btn.className='cta'
 btn.onclick=()=>dismiss(cb);$('#buttons').append(btn)
 }
 modal.showModal()
}
function dismiss(fn){
 modal.close();banner.hidden=phase!=="handoff";board.style.visibility='';paused=false;last=performance.now();fn()
}
modal.oncancel=()=>dismiss(closeFn)
function win(){
 db.round=null
 phase='won';act.textContent='Play again';hint.textContent='All pairs found!'
 if(duel){
 const leaders=scores.flatMap((v,i)=>v===Math.max(...scores)?[i+1]:[])
 let result=!multi()?'All pairs found!':leaders.length===1?'Winner · Player '+leaders[0]+'!':'Draw!'
 let summary=multi()?scores.map((v,i)=>'<article style="color:'+tones[i]+'">Player '+(i+1)+' <b>'+v+'</b></article>').join(''):'<b>Pairs found · '+matches+'</b>'
 let again=multi()?'Rematch':'Play again'
 act.textContent=again;hint.textContent=result;chime(523,659,784,1047)
 popup(result,summary+'<p>Moves · '+moves+' &nbsp; Time · '+format(elapsed/1000)+'</p>',[[again,begin],['View board',()=>{}]])
 return
 }
 let prev=read(n),s=Math.floor(elapsed/1000),record=!prev||moves<prev.moves||moves===prev.moves&&s<prev.s
 let saved=record&&save(n,{moves,s})
 chime(523,659,784,1047,1319)
 popup(saved?'New best!':'All pairs found!','<p>Moves · '+moves+' &nbsp; Time · '+format(s)+'</p>',[['Play again',begin],['View board',()=>{}]])
}
const close=[['Continue',()=>{}]]
function pause(){checkpoint();if(duel)return popup('Pause','<p>'+(multi()?turn()+' · '+scores.join(' : '):'Pairs · '+matches+' / '+n)+'</p>',[['Continue',()=>{}]])
 popup('Pause','<p>'+matches+' / '+n+' · '+format(elapsed/1000)+'</p>',[['Continue',()=>{}]])}
act.onclick=()=>phase==='ready'||phase==='won'?begin():phase==='study'?hide():pause()
$('#help').onclick=()=>duel?popup('Hidden cards','<p>Choose a board size and player count. Flip two cards and remember where they are. Find all pairs without a preview.</p><p>With multiple players, pass the turn after a miss. A match earns a point and another turn. The winner is the player with the most pairs.</p>',[['Got it',()=>{}]]):popup('How to play','<p>Choose 8, 12 or 16 cards. You have five seconds to memorize the shuffled cards.</p><p>Flip two cards at a time. Find all pairs in as few moves as possible. Time breaks ties.</p>',close)
$('#best').onclick=()=>popup('Best scores · Classic',[4,6,8].map((k,i)=>{let r=read(k);return '<article>'+['Easy','Normal','Expert'][i]+'<span>'+(r?'Moves · '+r.moves+' · '+format(r.s):'No wins yet')+'</span></article>'}).join(''),close)
function change(){
 let v=mode.value,t=+count.value;mode.value=n;count.value=total
 function go(){db.round=null;flush();total=t;count.value=t;mode.value=v;reset()}
 if(['ready','won'].includes(phase))go()
 else popup('New game?','<p>Your current round will end.</p>',[['Restart',go],['Continue',()=>{}]])
}
function switchMode(d){
 function apply(){
 if(phase){db.round=null;flush()}
 duel=d;document.body.classList.toggle('duel',d)
 $('#two').setAttribute('aria-pressed',d);$('#solo').setAttribute('aria-pressed',!d)
 mode.innerHTML=d?'<option value=18>36 cards</option><option value=32>64 cards</option><option value=50>100 cards</option>':classic
 mode.value=d?50:6;reset()
 }
 if(['ready','won',undefined].includes(phase))apply()
 else popup('Switch mode?','<p>Your current round will end.</p>',[['Switch',apply],['Continue',()=>{}]])
}
$('#two').onclick=()=>{if(!duel)switchMode(true)}
$('#solo').onclick=()=>{if(duel)switchMode(false)}
count.value=1;count.onchange=change;mode.onchange=change;$('#restart').onclick=change;switchMode(db.round?.duel!==false)

function checkpoint(){
 if(phase==='won')db.round=null
 else if(phase!=='ready'){
 const cards=Array.from(board.children)
 db.round={duel,n,total,player:phase==='wait'&&multi()?(player+1)%total:player,
 moves,elapsed,deck:cards.map(c=>c.cat),owners:cards.map(c=>c.owner??-1)}
 }
 flush()
}
function restore(){
 let r=db.round
 if(!r)return
 try{
 if(typeof r.duel!=='boolean'||!(r.duel?[18,32,50]:[4,6,8]).includes(r.n)||
 ![1,2,3,4].includes(r.total)||!Number.isInteger(r.player)||r.player<0||r.player>=r.total||
 !Array.isArray(r.deck)||!Array.isArray(r.owners)||r.deck.length!==r.n*2||r.owners.length!==r.deck.length||
 !Number.isSafeInteger(r.moves)||r.moves<0||!Number.isFinite(r.elapsed)||r.elapsed<0)throw Error()
 const ids=[...new Set(r.deck)]
 if(ids.length!==r.n||ids.some(i=>!Number.isInteger(i)||!art[i]||r.deck.filter(k=>k===i).length!==2)||
 r.owners.some((v,i)=>!Number.isInteger(v)||v< -1||v>=r.total||v!==r.owners[r.deck.indexOf(r.deck[i])])||!r.owners.includes(-1))throw Error()
 total=r.total;count.value=total;mode.value=r.n;current=ids;reset(true)
 player=r.player;moves=r.moves;elapsed=r.elapsed
 Array.from(board.children).forEach((c,i)=>{
 c.cat=r.deck[i];c.querySelector('img').src=art[c.cat]
 let owner=r.owners[i];flip(c,owner>=0)
 if(owner>=0){c.owner=owner;c.classList.add('done');c.style.setProperty('--tone',tones[owner]);scores[owner]++;matches+=.5}
 })
 scores=scores.map(v=>v/2);phase='play';last=performance.now();stats()
 act.textContent='Ⅱ  Pause';hint.textContent=turn();pause()
 }catch{db.round=null;reset()}
}
restore()
$('#language').textContent=['EN','RU','ES'][language]
$('#language').onclick=()=>popup('Language','',['English','Русский','Español'].map((name,i)=>[name,()=>{
 if(i===language)return
 checkpoint();db.lang=language=i;flush();render()
}]))
return {checkpoint,resume(){last=performance.now();clearInterval(timer);timer=setInterval(tick,80)}}

}
case 1: {
const $=q=>document.querySelector(q), board=$('section'), mode=$('select'), modal=$('dialog'), act=$('#action'), hint=$('#hint')
const names=art.map((_,i)=>'Кот №'+(i+1))
let current=[],historyIds=read('portraits108')
if(!Array.isArray(historyIds)||historyIds.length>50)historyIds=[]
function selectArt(size){
 const available=art.map((_,i)=>i).filter(i=>!historyIds.includes(i))
 return shuffle(available).slice(0,size)
}
function rememberArt(){
 historyIds=current.slice()
 db.portraits108=historyIds
}
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
$('#help').innerHTML=icon('M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.1')
$('#restart').innerHTML=icon('M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6')
$('#best').innerHTML=icon('M6 4h12v5a6 6 0 0 1-12 0ZM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 15v5M7 21h10')
// Audio is owned by the platform bridge.
function chime(...notes){
 if(!soundEnabled||frozen||!window.AudioContext)return
 audio??=new AudioContext();audio.resume().catch(()=>{})
 notes.forEach((f,i)=>{
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11
 o.frequency.value=f;o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.start(t);o.stop(t+.62)
 })
}
let n,phase,first,matches,moves,elapsed,last,remaining,paused=false,closeFn
const format=s=>[Math.floor(s/60),Math.floor(s%60)].map(v=>String(v).padStart(2,'0')).join(':')
const classic=mode.innerHTML;let duel=true,player=0,scores=[],total=1
const zoom=$('#zoom'),count=$('#count'),banner=$('#handoff')
const tones=['#ffcd83','#89e5ef','#ffb9cf','#bbefa2']
const multi=()=>duel&&total>1
function team(){
 if(!multi())return
 scores.forEach((v,i)=>{
 let chip=$('#score').children[i]
 if(chip.dataset.score!=v)chip.innerHTML='Игрок '+(i+1)+' <b>'+v+'</b>'
 chip.dataset.score=v;chip.classList.toggle('active',i===player)
 })
}
function turn(){return multi()?'Ход игрока '+(player+1):'Откройте две карты'}
function passTurn(){
 player=(player+1)%total;team();phase='handoff';remaining=950
 banner.style.setProperty('--tone',tones[player]);banner.textContent='✦ '+turn()+' ✦';banner.hidden=false
 hint.textContent=turn();chime(392,523)
}
function stats(){
 if(duel)team()

 $('#pairs').textContent=matches+' / '+n;$('#moves').textContent=moves;$('#time').textContent=format(elapsed/1000)
}
function layout(){
 let cols=duel?Math.sqrt(n*2):innerWidth<=520&&n!==8?(n===4?2:3):4
 board.style.setProperty('--cols',cols);board.style.setProperty('--ratio',cols*cols/(2*n))
}
window.onresize=layout
function flip(c,show){
 c.disabled=show;c.classList.toggle('open',show)
 c.setAttribute('aria-label','Карта '+c.pos+(show?', '+(duel?'Кот '+(c.cat+1):names[c.cat]):', закрыта'))
}
function shuffle(a){
 for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function reset(keep=false){
 player=0;scores=Array(total).fill(0);banner.hidden=true
 document.body.classList.toggle('single',!multi())
 $('#score').replaceChildren()
 if(multi())scores.forEach((_,i)=>{let chip=document.createElement('div');chip.style.setProperty('--tone',tones[i]);$('#score').append(chip)})
 zoom.replaceChildren();n=+mode.value;phase='ready';matches=moves=elapsed=0;first=null;layout();stats()
 board.replaceChildren()
 if(!keep)current=selectArt(n)
 let ids=current
 let deck=shuffle(ids.concat(ids))
 deck.forEach((id,i)=>{
 let c=document.createElement('button');c.className='card';c.pos=i+1;c.cat=id
 c.innerHTML='<span><svg viewBox="0 0 120 120"><use href="#back"/></svg></span><img alt="" src="'+art[id]+'">'
 flip(c,!duel);c.onclick=()=>{if(duel&&phase==='ready')begin();pick(c)};board.append(c)
 })
 if(duel){act.textContent='Начать';hint.textContent=multi()?'Игрок 1, откройте любые две карты':'Открывайте карты по две и запоминайте их места';return}
 act.textContent='▶  Начать';hint.textContent='Нажмите «Начать», чтобы перемешать карты.'
}
function begin(){
 if(duel){
 if(phase==='won')reset()
 rememberArt()
 phase='play';last=performance.now();act.textContent='Ⅱ  Пауза';hint.textContent=turn();checkpoint();return
 }
 reset(phase==='ready');rememberArt();phase='study';remaining=5000;last=performance.now();chime(523,659,784)
 act.textContent='Пропустить';hint.textContent='Запомните пары · 5';checkpoint()
}
function hide(){
 for(let c of board.children)flip(c,false)
 phase='play';last=performance.now();act.textContent='Ⅱ  Пауза';hint.textContent='Найдите одинаковые портреты.';chime(440)
}
function tick(){
 if(paused||phase==='ready'||phase==='won')return
 let now=performance.now(),dt=now-last;last=now
 if(phase==='handoff'){
 if((remaining-=dt)<=0){banner.hidden=true;phase='play'}
 return
 }
 if(phase==='study'){
 remaining-=dt
 if(remaining<=0)hide()
 else hint.textContent='Запомните пары · '+Math.ceil(remaining/1000)
 return
 }
 elapsed+=dt;stats()
 if(phase==='wait'&&(remaining-=dt)<=0){
 for(let c of board.children)if(!c.classList.contains('done'))flip(c,false)
 phase='play';hint.textContent='Попробуйте ещё раз.'
 if(duel){zoom.replaceChildren();if(multi())passTurn();else hint.textContent="Попробуйте ещё раз"}
 }
}

function pick(c){
 if(phase!=='play'||paused||c.disabled)return
 tick();flip(c,true)
 if(duel){
 if(!first)zoom.replaceChildren()
 let pic=document.createElement('img');pic.src=art[c.cat];pic.alt='Кот '+(c.cat+1);zoom.append(pic)
 if(!first){first=c;chime(494);hint.textContent=multi()?turn()+' · найдите пару':'Найдите пару';return}
 }
 if(!first){first=c;chime(494);hint.textContent='Где такой же кот?';return}
 let a=first;first=null;moves++
 if(a.cat===c.cat){
 matches++;a.owner=c.owner=player;a.classList.add('done');c.classList.add('done')
 hint.textContent='Пара найдена!';chime(659,784,988)
 if(duel){
 scores[player]++
 for(let tile of [a,c])tile.style.setProperty('--tone',tones[player])
 hint.textContent=multi()?'Пара! Игрок '+(player+1)+' ходит ещё раз':'Пара найдена!'
 }
 if(matches===n)win()
 }else{chime(392,330);phase='wait';remaining=duel?1600:1050;hint.textContent=multi()?'Не совпали · следующий игрок '+((player+1)%total+1):'Разные коты…'}
 stats();checkpoint()
}
function popup(title,body,options,back=()=>{}){
 paused=true;closeFn=back;banner.hidden=true
 if(phase!=='won'&&phase!=='ready')board.style.visibility='hidden'
 $('#title').textContent=title;$('#info').innerHTML=body;$('#buttons').replaceChildren()
 for(let [label,cb] of options){
 let btn=document.createElement('button');btn.textContent=label
 if(!$('#buttons').children.length)btn.className='cta'
 btn.onclick=()=>dismiss(cb);$('#buttons').append(btn)
 }
 modal.showModal()
}
function dismiss(fn){
 modal.close();banner.hidden=phase!=="handoff";board.style.visibility='';paused=false;last=performance.now();fn()
}
modal.oncancel=()=>dismiss(closeFn)
function win(){
 db.round=null
 phase='won';act.textContent='Ещё раз';hint.textContent='Все пары собраны!'
 if(duel){
 const leaders=scores.flatMap((v,i)=>v===Math.max(...scores)?[i+1]:[])
 let result=!multi()?'Все пары собраны!':leaders.length===1?'Победил игрок '+leaders[0]+'!':'Ничья!'
 let summary=multi()?scores.map((v,i)=>'<article style="color:'+tones[i]+'">Игрок '+(i+1)+' <b>'+v+'</b></article>').join(''):'<b>Найдено пар · '+matches+'</b>'
 let again=multi()?'Реванш':'Ещё раз'
 act.textContent=again;hint.textContent=result;chime(523,659,784,1047)
 popup(result,summary+'<p>Ходов · '+moves+' &nbsp; Время · '+format(elapsed/1000)+'</p>',[[again,begin],['Посмотреть поле',()=>{}]])
 return
 }
 let prev=read(n),s=Math.floor(elapsed/1000),record=!prev||moves<prev.moves||moves===prev.moves&&s<prev.s
 let saved=record&&save(n,{moves,s})
 chime(523,659,784,1047,1319)
 popup(saved?'Новый рекорд!':'Все пары собраны!','<p>Ходов · '+moves+' &nbsp; Время · '+format(s)+'</p>',[['Ещё раз',begin],['К полю',()=>{}]])
}
const close=[['Продолжить',()=>{}]]
function pause(){checkpoint();if(duel)return popup('Пауза','<p>'+(multi()?turn()+' · '+scores.join(' : '):'Пары · '+matches+' / '+n)+'</p>',[['Продолжить',()=>{}]])
 popup('Пауза','<p>'+matches+' / '+n+' · '+format(elapsed/1000)+'</p>',[['Продолжить',()=>{}]])}
act.onclick=()=>phase==='ready'||phase==='won'?begin():phase==='study'?hide():pause()
$('#help').onclick=()=>duel?popup('Закрытые карты','<p>Выберите размер поля и число игроков. Открывайте по две карты и запоминайте их расположение. Соберите все пары без предварительного просмотра.</p><p>Если играете компанией, передавайте ход после промаха. За совпадение вы получаете очко и ещё один ход. Побеждает тот, кто собрал больше пар.</p>',[['Понятно',()=>{}]]):popup('Правила','<p>Выберите 8, 12 или 16 карт. После старта у вас будет пять секунд на запоминание.</p><p>Открывайте по две карты. Найдите все пары за минимум ходов. При равном числе ходов побеждает лучшее время.</p>',close)
$('#best').onclick=()=>popup('Рекорды · Классика',[4,6,8].map((k,i)=>{let r=read(k);return '<article>'+['Легко','Средне','Сложно'][i]+'<span>'+(r?'Ходы · '+r.moves+' · '+format(r.s):'Нет побед')+'</span></article>'}).join(''),close)
function change(){
 let v=mode.value,t=+count.value;mode.value=n;count.value=total
 function go(){db.round=null;flush();total=t;count.value=t;mode.value=v;reset()}
 if(['ready','won'].includes(phase))go()
 else popup('Новая партия?','<p>Текущая партия завершится.</p>',[['Начать заново',go],['Продолжить',()=>{}]])
}
function switchMode(d){
 function apply(){
 if(phase){db.round=null;flush()}
 duel=d;document.body.classList.toggle('duel',d)
 $('#two').setAttribute('aria-pressed',d);$('#solo').setAttribute('aria-pressed',!d)
 mode.innerHTML=d?'<option value=18>36 карт</option><option value=32>64 карты</option><option value=50>100 карт</option>':classic
 mode.value=d?50:6;reset()
 }
 if(['ready','won',undefined].includes(phase))apply()
 else popup('Сменить режим?','<p>Текущая партия завершится.</p>',[['Сменить',apply],['Продолжить',()=>{}]])
}
$('#two').onclick=()=>{if(!duel)switchMode(true)}
$('#solo').onclick=()=>{if(duel)switchMode(false)}
count.value=1;count.onchange=change;mode.onchange=change;$('#restart').onclick=change;switchMode(db.round?.duel!==false)

function checkpoint(){
 if(phase==='won')db.round=null
 else if(phase!=='ready'){
 const cards=Array.from(board.children)
 db.round={duel,n,total,player:phase==='wait'&&multi()?(player+1)%total:player,
 moves,elapsed,deck:cards.map(c=>c.cat),owners:cards.map(c=>c.owner??-1)}
 }
 flush()
}
function restore(){
 let r=db.round
 if(!r)return
 try{
 if(typeof r.duel!=='boolean'||!(r.duel?[18,32,50]:[4,6,8]).includes(r.n)||
 ![1,2,3,4].includes(r.total)||!Number.isInteger(r.player)||r.player<0||r.player>=r.total||
 !Array.isArray(r.deck)||!Array.isArray(r.owners)||r.deck.length!==r.n*2||r.owners.length!==r.deck.length||
 !Number.isSafeInteger(r.moves)||r.moves<0||!Number.isFinite(r.elapsed)||r.elapsed<0)throw Error()
 const ids=[...new Set(r.deck)]
 if(ids.length!==r.n||ids.some(i=>!Number.isInteger(i)||!art[i]||r.deck.filter(k=>k===i).length!==2)||
 r.owners.some((v,i)=>!Number.isInteger(v)||v< -1||v>=r.total||v!==r.owners[r.deck.indexOf(r.deck[i])])||!r.owners.includes(-1))throw Error()
 total=r.total;count.value=total;mode.value=r.n;current=ids;reset(true)
 player=r.player;moves=r.moves;elapsed=r.elapsed
 Array.from(board.children).forEach((c,i)=>{
 c.cat=r.deck[i];c.querySelector('img').src=art[c.cat]
 let owner=r.owners[i];flip(c,owner>=0)
 if(owner>=0){c.owner=owner;c.classList.add('done');c.style.setProperty('--tone',tones[owner]);scores[owner]++;matches+=.5}
 })
 scores=scores.map(v=>v/2);phase='play';last=performance.now();stats()
 act.textContent='Ⅱ  Пауза';hint.textContent=turn();pause()
 }catch{db.round=null;reset()}
}
restore()
$('#language').textContent=['EN','RU','ES'][language]
$('#language').onclick=()=>popup('Язык','',['English','Русский','Español'].map((name,i)=>[name,()=>{
 if(i===language)return
 checkpoint();db.lang=language=i;flush();render()
}]))
return {checkpoint,resume(){last=performance.now();clearInterval(timer);timer=setInterval(tick,80)}}

}
case 2: {
const $=q=>document.querySelector(q), board=$('section'), mode=$('select'), modal=$('dialog'), act=$('#action'), hint=$('#hint')
const names=art.map((_,i)=>'Gato №'+(i+1))
let current=[],historyIds=read('portraits108')
if(!Array.isArray(historyIds)||historyIds.length>50)historyIds=[]
function selectArt(size){
 const available=art.map((_,i)=>i).filter(i=>!historyIds.includes(i))
 return shuffle(available).slice(0,size)
}
function rememberArt(){
 historyIds=current.slice()
 db.portraits108=historyIds
}
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
$('#help').innerHTML=icon('M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.1')
$('#restart').innerHTML=icon('M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6')
$('#best').innerHTML=icon('M6 4h12v5a6 6 0 0 1-12 0ZM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 15v5M7 21h10')
// Audio is owned by the platform bridge.
function chime(...notes){
 if(!soundEnabled||frozen||!window.AudioContext)return
 audio??=new AudioContext();audio.resume().catch(()=>{})
 notes.forEach((f,i)=>{
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11
 o.frequency.value=f;o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.start(t);o.stop(t+.62)
 })
}
let n,phase,first,matches,moves,elapsed,last,remaining,paused=false,closeFn
const format=s=>[Math.floor(s/60),Math.floor(s%60)].map(v=>String(v).padStart(2,'0')).join(':')
const classic=mode.innerHTML;let duel=true,player=0,scores=[],total=1
const zoom=$('#zoom'),count=$('#count'),banner=$('#handoff')
const tones=['#ffcd83','#89e5ef','#ffb9cf','#bbefa2']
const multi=()=>duel&&total>1
function team(){
 if(!multi())return
 scores.forEach((v,i)=>{
 let chip=$('#score').children[i]
 if(chip.dataset.score!=v)chip.innerHTML='Jugador '+(i+1)+' <b>'+v+'</b>'
 chip.dataset.score=v;chip.classList.toggle('active',i===player)
 })
}
function turn(){return multi()?'Turno · Jugador '+(player+1):'Voltea dos cartas'}
function passTurn(){
 player=(player+1)%total;team();phase='handoff';remaining=950
 banner.style.setProperty('--tone',tones[player]);banner.textContent='✦ '+turn()+' ✦';banner.hidden=false
 hint.textContent=turn();chime(392,523)
}
function stats(){
 if(duel)team()

 $('#pairs').textContent=matches+' / '+n;$('#moves').textContent=moves;$('#time').textContent=format(elapsed/1000)
}
function layout(){
 let cols=duel?Math.sqrt(n*2):innerWidth<=520&&n!==8?(n===4?2:3):4
 board.style.setProperty('--cols',cols);board.style.setProperty('--ratio',cols*cols/(2*n))
}
window.onresize=layout
function flip(c,show){
 c.disabled=show;c.classList.toggle('open',show)
 c.setAttribute('aria-label','Carta '+c.pos+(show?', '+(duel?'Gato '+(c.cat+1):names[c.cat]):', oculta'))
}
function shuffle(a){
 for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function reset(keep=false){
 player=0;scores=Array(total).fill(0);banner.hidden=true
 document.body.classList.toggle('single',!multi())
 $('#score').replaceChildren()
 if(multi())scores.forEach((_,i)=>{let chip=document.createElement('div');chip.style.setProperty('--tone',tones[i]);$('#score').append(chip)})
 zoom.replaceChildren();n=+mode.value;phase='ready';matches=moves=elapsed=0;first=null;layout();stats()
 board.replaceChildren()
 if(!keep)current=selectArt(n)
 let ids=current
 let deck=shuffle(ids.concat(ids))
 deck.forEach((id,i)=>{
 let c=document.createElement('button');c.className='card';c.pos=i+1;c.cat=id
 c.innerHTML='<span><svg viewBox="0 0 120 120"><use href="#back"/></svg></span><img alt="" src="'+art[id]+'">'
 flip(c,!duel);c.onclick=()=>{if(duel&&phase==='ready')begin();pick(c)};board.append(c)
 })
 if(duel){act.textContent='Jugar';hint.textContent=multi()?'Jugador 1, voltea dos cartas':'Voltea dos cartas y recuerda su lugar';return}
 act.textContent='▶  Jugar';hint.textContent='Pulsa «Jugar» para barajar las cartas.'
}
function begin(){
 if(duel){
 if(phase==='won')reset()
 rememberArt()
 phase='play';last=performance.now();act.textContent='Ⅱ  Pausa';hint.textContent=turn();checkpoint();return
 }
 reset(phase==='ready');rememberArt();phase='study';remaining=5000;last=performance.now();chime(523,659,784)
 act.textContent='Omitir';hint.textContent='Memoriza las parejas · 5';checkpoint()
}
function hide(){
 for(let c of board.children)flip(c,false)
 phase='play';last=performance.now();act.textContent='Ⅱ  Pausa';hint.textContent='Busca los retratos iguales.';chime(440)
}
function tick(){
 if(paused||phase==='ready'||phase==='won')return
 let now=performance.now(),dt=now-last;last=now
 if(phase==='handoff'){
 if((remaining-=dt)<=0){banner.hidden=true;phase='play'}
 return
 }
 if(phase==='study'){
 remaining-=dt
 if(remaining<=0)hide()
 else hint.textContent='Memoriza las parejas · '+Math.ceil(remaining/1000)
 return
 }
 elapsed+=dt;stats()
 if(phase==='wait'&&(remaining-=dt)<=0){
 for(let c of board.children)if(!c.classList.contains('done'))flip(c,false)
 phase='play';hint.textContent='Inténtalo de nuevo.'
 if(duel){zoom.replaceChildren();if(multi())passTurn();else hint.textContent="Inténtalo de nuevo"}
 }
}

function pick(c){
 if(phase!=='play'||paused||c.disabled)return
 tick();flip(c,true)
 if(duel){
 if(!first)zoom.replaceChildren()
 let pic=document.createElement('img');pic.src=art[c.cat];pic.alt='Gato '+(c.cat+1);zoom.append(pic)
 if(!first){first=c;chime(494);hint.textContent=multi()?turn()+' · busca la pareja':'Busca la pareja';return}
 }
 if(!first){first=c;chime(494);hint.textContent='Dónde está el otro gato?';return}
 let a=first;first=null;moves++
 if(a.cat===c.cat){
 matches++;a.owner=c.owner=player;a.classList.add('done');c.classList.add('done')
 hint.textContent='Pareja encontrada!';chime(659,784,988)
 if(duel){
 scores[player]++
 for(let tile of [a,c])tile.style.setProperty('--tone',tones[player])
 hint.textContent=multi()?'Pareja! Jugador '+(player+1)+' repite turno':'Pareja encontrada!'
 }
 if(matches===n)win()
 }else{chime(392,330);phase='wait';remaining=duel?1600:1050;hint.textContent=multi()?'Sin pareja · siguiente jugador '+((player+1)%total+1):'Gatos distintos…'}
 stats();checkpoint()
}
function popup(title,body,options,back=()=>{}){
 paused=true;closeFn=back;banner.hidden=true
 if(phase!=='won'&&phase!=='ready')board.style.visibility='hidden'
 $('#title').textContent=title;$('#info').innerHTML=body;$('#buttons').replaceChildren()
 for(let [label,cb] of options){
 let btn=document.createElement('button');btn.textContent=label
 if(!$('#buttons').children.length)btn.className='cta'
 btn.onclick=()=>dismiss(cb);$('#buttons').append(btn)
 }
 modal.showModal()
}
function dismiss(fn){
 modal.close();banner.hidden=phase!=="handoff";board.style.visibility='';paused=false;last=performance.now();fn()
}
modal.oncancel=()=>dismiss(closeFn)
function win(){
 db.round=null
 phase='won';act.textContent='Otra partida';hint.textContent='Todas las parejas encontradas!'
 if(duel){
 const leaders=scores.flatMap((v,i)=>v===Math.max(...scores)?[i+1]:[])
 let result=!multi()?'Todas las parejas encontradas!':leaders.length===1?'Ganador · Jugador '+leaders[0]+'!':'Empate!'
 let summary=multi()?scores.map((v,i)=>'<article style="color:'+tones[i]+'">Jugador '+(i+1)+' <b>'+v+'</b></article>').join(''):'<b>Pares encontrados · '+matches+'</b>'
 let again=multi()?'Revancha':'Otra partida'
 act.textContent=again;hint.textContent=result;chime(523,659,784,1047)
 popup(result,summary+'<p>Turnos · '+moves+' &nbsp; Tiempo · '+format(elapsed/1000)+'</p>',[[again,begin],['Ver tablero',()=>{}]])
 return
 }
 let prev=read(n),s=Math.floor(elapsed/1000),record=!prev||moves<prev.moves||moves===prev.moves&&s<prev.s
 let saved=record&&save(n,{moves,s})
 chime(523,659,784,1047,1319)
 popup(saved?'Nuevo récord!':'Todas las parejas encontradas!','<p>Turnos · '+moves+' &nbsp; Tiempo · '+format(s)+'</p>',[['Otra partida',begin],['Ver tablero',()=>{}]])
}
const close=[['Continuar',()=>{}]]
function pause(){checkpoint();if(duel)return popup('Pausa','<p>'+(multi()?turn()+' · '+scores.join(' : '):'Pares · '+matches+' / '+n)+'</p>',[['Continuar',()=>{}]])
 popup('Pausa','<p>'+matches+' / '+n+' · '+format(elapsed/1000)+'</p>',[['Continuar',()=>{}]])}
act.onclick=()=>phase==='ready'||phase==='won'?begin():phase==='study'?hide():pause()
$('#help').onclick=()=>duel?popup('Cartas ocultas','<p>Elige el tamaño y el número de jugadores. Voltea dos cartas y recuerda su posición. Encuentra todos los pares sin vista previa.</p><p>En grupo, cede el turno tras un fallo. Cada pareja te da un punto y otro turno. Gana quien consiga más parejas.</p>',[['Entendido',()=>{}]]):popup('Cómo jugar','<p>Elige 8, 12 o 16 cartas. Tienes cinco segundos para memorizar las cartas.</p><p>Voltea dos cartas por turno. Encuentra todos los pares en el menor número de turnos. El tiempo desempata.</p>',close)
$('#best').onclick=()=>popup('Récords · Clásico',[4,6,8].map((k,i)=>{let r=read(k);return '<article>'+['Fácil','Normal','Difícil'][i]+'<span>'+(r?'Turnos · '+r.moves+' · '+format(r.s):'Sin victorias')+'</span></article>'}).join(''),close)
function change(){
 let v=mode.value,t=+count.value;mode.value=n;count.value=total
 function go(){db.round=null;flush();total=t;count.value=t;mode.value=v;reset()}
 if(['ready','won'].includes(phase))go()
 else popup('Nueva partida?','<p>Se perderá la partida actual.</p>',[['Reiniciar',go],['Continuar',()=>{}]])
}
function switchMode(d){
 function apply(){
 if(phase){db.round=null;flush()}
 duel=d;document.body.classList.toggle('duel',d)
 $('#two').setAttribute('aria-pressed',d);$('#solo').setAttribute('aria-pressed',!d)
 mode.innerHTML=d?'<option value=18>36 cartas</option><option value=32>64 cartas</option><option value=50>100 cartas</option>':classic
 mode.value=d?50:6;reset()
 }
 if(['ready','won',undefined].includes(phase))apply()
 else popup('Cambiar de modo?','<p>Se perderá la partida actual.</p>',[['Cambiar',apply],['Continuar',()=>{}]])
}
$('#two').onclick=()=>{if(!duel)switchMode(true)}
$('#solo').onclick=()=>{if(duel)switchMode(false)}
count.value=1;count.onchange=change;mode.onchange=change;$('#restart').onclick=change;switchMode(db.round?.duel!==false)

function checkpoint(){
 if(phase==='won')db.round=null
 else if(phase!=='ready'){
 const cards=Array.from(board.children)
 db.round={duel,n,total,player:phase==='wait'&&multi()?(player+1)%total:player,
 moves,elapsed,deck:cards.map(c=>c.cat),owners:cards.map(c=>c.owner??-1)}
 }
 flush()
}
function restore(){
 let r=db.round
 if(!r)return
 try{
 if(typeof r.duel!=='boolean'||!(r.duel?[18,32,50]:[4,6,8]).includes(r.n)||
 ![1,2,3,4].includes(r.total)||!Number.isInteger(r.player)||r.player<0||r.player>=r.total||
 !Array.isArray(r.deck)||!Array.isArray(r.owners)||r.deck.length!==r.n*2||r.owners.length!==r.deck.length||
 !Number.isSafeInteger(r.moves)||r.moves<0||!Number.isFinite(r.elapsed)||r.elapsed<0)throw Error()
 const ids=[...new Set(r.deck)]
 if(ids.length!==r.n||ids.some(i=>!Number.isInteger(i)||!art[i]||r.deck.filter(k=>k===i).length!==2)||
 r.owners.some((v,i)=>!Number.isInteger(v)||v< -1||v>=r.total||v!==r.owners[r.deck.indexOf(r.deck[i])])||!r.owners.includes(-1))throw Error()
 total=r.total;count.value=total;mode.value=r.n;current=ids;reset(true)
 player=r.player;moves=r.moves;elapsed=r.elapsed
 Array.from(board.children).forEach((c,i)=>{
 c.cat=r.deck[i];c.querySelector('img').src=art[c.cat]
 let owner=r.owners[i];flip(c,owner>=0)
 if(owner>=0){c.owner=owner;c.classList.add('done');c.style.setProperty('--tone',tones[owner]);scores[owner]++;matches+=.5}
 })
 scores=scores.map(v=>v/2);phase='play';last=performance.now();stats()
 act.textContent='Ⅱ  Pausa';hint.textContent=turn();pause()
 }catch{db.round=null;reset()}
}
restore()
$('#language').textContent=['EN','RU','ES'][language]
$('#language').onclick=()=>popup('Idioma','',['English','Русский','Español'].map((name,i)=>[name,()=>{
 if(i===language)return
 checkpoint();db.lang=language=i;flush();render()
}]))
return {checkpoint,resume(){last=performance.now();clearInterval(timer);timer=setInterval(tick,80)}}

}
}}
const storeData=async s=>localStorage.setItem('catmonet108',s)
const loadData=async()=>localStorage.getItem('catmonet108')
const locale=async()=>navigator.language
const ready=()=>{}
document.onvisibilitychange=()=>document.hidden?suspend():resume()
start()
