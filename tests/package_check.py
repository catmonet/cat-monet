from pathlib import Path
import re,zipfile,hashlib
with zipfile.ZipFile('build/CatMonetPlayables.zip') as z:
 assert z.testzip() is None
 files=z.infolist()
 assert len(files)<=8000 and sum(i.file_size for i in files)<15*1024**2
 assert all(i.file_size<512*1024 and re.fullmatch(r'[A-Za-z0-9._/-]+',i.filename) for i in files)
 assert len({hashlib.sha256(z.read(f'assets/{i}.webp')).digest() for i in range(108)})==108
 html=z.read('index.html').decode()
 assert html.index('https://www.youtube.com/game_api/v1')<html.index('src="game.js"')
 code=z.read('game.js').decode()
 for token in ['localStorage','navigator.language','onvisibilitychange','preventDefault','https://','http://']:
  assert token not in code
 assert 'ytgame' not in Path('build/web/game.js').read_text()
 print(len(files),'files,',sum(i.file_size for i in files),'bytes')
