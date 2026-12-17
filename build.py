from pathlib import Path
import re, json,shutil,zipfile,base64
root=Path(__file__).resolve().parent
def read(name):return (root/'src'/name).read_text()
table={k:[a,k,b] for k,a,b in (line.split('|') for line in read('text.tsv').splitlines())}
def localize(s,i):
 s=re.sub('[а-яА-ЯёЁ]+(?: [а-яА-ЯёЁ]+)*',lambda m:table[m[0]][i],s)
 return s.replace('The winner is the player, with','The winner is the player with').replace('Gana quien, consiga','Gana quien consiga').replace('», to shuffle','» to shuffle').replace('», para barajar','» para barajar')
html=read('index.html').replace('</style>',read('extra.css')+'</style>')
main=html.split('<main hidden>')[1].split('</main>')[0]
html=html.replace(main,'')
js=read('platform.js')+'\nconst views='+json.dumps([localize(main,i) for i in range(3)],ensure_ascii=False)+'\n'
js+='function makeGame(lang){switch(lang){\n'+''.join('case '+str(i)+': {\n'+localize(read('game.js'),i)+'\n}\n' for i in range(3))+'}}\n'
for kind in ['youtube','web']:
 out=root/'build'/kind
 out.mkdir(parents=True,exist_ok=True)
 shutil.copytree(root/'assets',out/'assets',dirs_exist_ok=True)
 sdk='<script src="https://www.youtube.com/game_api/v1"></script>' if kind=='youtube' else ''
 page=html.replace('<!--SDK-->',sdk)
 code=js+read(kind+'.js')
 (out/'game.js').write_text(code)
 (out/'index.html').write_text(page+'<script src="game.js"></script></body></html>')
 if kind=='youtube':
  with zipfile.ZipFile(root/'build/CatMonetPlayables.zip','w',zipfile.ZIP_DEFLATED) as z:
   for file in sorted(out.rglob('*')):
    if file.is_file():z.write(file,file.relative_to(out))
 else:
  def data(name):return 'data:image/webp;base64,'+base64.b64encode((out/'assets'/(str(name)+'.webp')).read_bytes()).decode()
  offline=page.replace('assets/garden.webp',data('garden'))+'<script>'+code.replace("Array.from({length:108},(_,i)=>'assets/'+i+'.webp')",json.dumps([data(i) for i in range(108)]))+'</script></body></html>'
  (root/'build/CatMonet.html').write_text(offline)
