const fs=require('node:fs'),path=require('node:path');
const root=__dirname,dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
for(const dir of ['src','public'])fs.cpSync(path.join(root,dir),dir==='public'?dist:path.join(dist,dir),{recursive:true});
fs.copyFileSync(path.join(root,'index.html'),path.join(dist,'index.html'));
console.log('Built static app in dist');
