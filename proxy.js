const http = require('http');
const https = require('https');
const { URL } = require('url');

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  let targetUrl;
  let targetPort;
  let targetProtocol;

  // Route /api requests to backend (port 3000)
  if (req.url.startsWith('/api')) {
    targetUrl = `http://localhost:3000${req.url}`;
    targetPort = 3000;
    targetProtocol = http;
  }
  // Route everything else to frontend (port 5173)
  else {
    targetUrl = `http://localhost:5173${req.url}`;
    targetPort = 5173;
    targetProtocol = http;
  }

  const proxyReq = targetProtocol.request(targetUrl, {
    method: req.method,
    headers: {
      ...req.headers,
      'Host': 'localhost',
    },
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    console.error('Proxy error:', err);
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Bad Gateway');
  });

  req.pipe(proxyReq);
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`Reverse proxy running on port ${PORT}`);
  console.log(`Frontend (/) -> localhost:5173`);
  console.log(`Backend (/api) -> localhost:3000`);
  console.log(`\nNgrok tunnel this port for external access: ngrok http 8080`);
});
