const {game,system}=ytgame
const storeData=s=>game.saveData(s),loadData=()=>game.loadData(),locale=()=>system.getLanguage(),ready=()=>game.gameReady()
system.onPause(suspend)
system.onResume(resume)
soundEnabled=system.isAudioEnabled()
system.onAudioEnabledChange(v=>{soundEnabled=v;if(!v)quiet()})
game.firstFrameReady()
start()
