const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
for(const line of (fs.existsSync(path.join(__dirname,'.env'))?fs.readFileSync(path.join(__dirname,'.env'),'utf8'): '').split(/\r?\n/)){
 const match=line.match(/^([^#=]+)=["']?(.*?)["']?\s*$/);if(match&&!process.env[match[1].trim()])process.env[match[1].trim()]=match[2];
}
const root=process.argv.includes('--preview')?path.join(__dirname,'dist'):__dirname;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);return res.end()}
 if(pathname===' /config.json '.trim()){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({url:process.env.SUPABASE_URL||'',anonKey:process.env.SUPABASE_ANON_KEY||''}))}
 let rel=pathname==='/'?'index.html':pathname.slice(1);
 let file=path.resolve(root,rel);
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
 if(!fs.existsSync(file)&&!process.argv.includes('--preview'))file=path.resolve(root,'public',rel);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('Not found')}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const port=Number(process.env.PORT||5173);server.listen(port,'0.0.0.0',()=>console.log('DiscoverZed is running at http://localhost:'+port));
