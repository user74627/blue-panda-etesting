const http=require('http'),fs=require('fs'),p=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
  let f=decodeURIComponent(req.url.split('?')[0]);
  if(f==='/')f='/index.html';
  const fp=p.join(__dirname,f);
  if(!fp.startsWith(__dirname)||!fs.existsSync(fp)){res.writeHead(404);return res.end('nf');}
  res.writeHead(200,{'Content-Type':T[p.extname(fp)]||'text/plain'});
  fs.createReadStream(fp).pipe(res);
}).listen(8777,'127.0.0.1',()=>console.log('http://127.0.0.1:8777'));
