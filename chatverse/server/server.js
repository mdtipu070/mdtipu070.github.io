import http from 'http';
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'chatverse-ws' }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const rooms = new Map();

function broadcast(channelId, payload) {
  const frame = JSON.stringify(payload);
  const clients = rooms.get(channelId) || new Set();
  for (const client of clients) {
    if (client.readyState === 1) client.send(frame);
  }
}

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.channels = new Set(['general']);
  if (!rooms.has('general')) rooms.set('general', new Set());
  rooms.get('general').add(ws);

  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (raw) => {
    try {
      const evt = JSON.parse(raw.toString());
      if (evt.type === 'channel:join') {
        if (!rooms.has(evt.channelId)) rooms.set(evt.channelId, new Set());
        rooms.get(evt.channelId).add(ws);
        ws.channels.add(evt.channelId);
      } else if (['message:new', 'thread:reply', 'reaction:toggle', 'typing:start'].includes(evt.type)) {
        broadcast(evt.channelId, { ...evt, serverTs: new Date().toISOString() });
      }
    } catch (_err) {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid JSON frame' }));
    }
  });

  ws.on('close', () => {
    for (const ch of ws.channels) rooms.get(ch)?.delete(ws);
  });
});

setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => console.log(`ChatVerse WS listening on port ${PORT}`));
