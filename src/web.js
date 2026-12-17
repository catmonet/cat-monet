const storeData=async s=>localStorage.setItem('catmonet108',s)
const loadData=async()=>localStorage.getItem('catmonet108')
const locale=async()=>navigator.language
const ready=()=>{}
document.onvisibilitychange=()=>document.hidden?suspend():resume()
start()
