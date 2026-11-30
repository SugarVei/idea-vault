import http from 'node:http';
import { readFileSync } from 'node:fs';

const port = Number(process.env.PORT || 4173);
const html = new URL('./index.html', import.meta.url);
const server = http.createServer((req, res) => {
  if (req.url?.split('?')[0] === '/' || req.url?.split('?')[0] === '/index.html') {
    try {
      const document = readFileSync(html);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(document);
    } catch {
      res.writeHead(503);
      res.end('Run npm run build to create index.html');
    }
  } else {
    res.writeHead(404);
    res.end();
  }
});
server.listen(port, '127.0.0.1', () => console.log(`Weatherglass at http://127.0.0.1:${port}`));
