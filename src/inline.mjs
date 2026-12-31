import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const files=existsSync('docs')?'docs':'dist';
const read=file=>readFileSync(files+'/'+file,'utf8');
const doc=readFileSync('src/template.html','utf8')
  .replace('<link rel="stylesheet" href="./night.css">',()=>'<style>\n'+read('night.css')+'\n'+read('visit.css')+'\n'+read('music.css')+'\n</style>')
  .replace('  <script defer src="./letter.js"></script>\n','')
  .replace('  <script defer src="./sky.js"></script>\n','')
  .replace('</body>',()=>'<script>\n'+read('sky.js')+'\n'+read('letter.js')+'\n'+read('music.js')+'\n</script>\n</body>');
writeFileSync(files+'/index.html',doc);
