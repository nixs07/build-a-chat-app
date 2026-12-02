
import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;

// Crear servidor HTTP
const server = http.createServer((req, res) => {
  fs.readFile('./public/index.html', (err, data) => {
    if (err) {
      res.writeHead(500);
      return res.end('Error loading index.html');
    }

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(data);
  });
});

// Crear servidor WebSocket
const wss = new WebSocketServer({ server });

// Función para transmitir mensajes a todos los clientes
function broadcast(message) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

// Conexión de un cliente
wss.on('connection', (socket, req) => {
  const username = new URL(req.url, "http://localhost").searchParams.get(
    "username",
  );

  // Avisar que un usuario se conectó
  broadcast(JSON.stringify({
    type: 'system',
    text: `${username} joined`
  }));

  // Recibir mensajes
  socket.on('message', (message) => {
    const { username, text } = JSON.parse(message);

    broadcast(JSON.stringify({
      type: 'chat',
      username,
      text
    }));
  });

  // Avisar que un usuario se desconectó
  socket.on('close', () => {
    broadcast(JSON.stringify({
      type: 'system',
      text: `${username} left`
    }));
  });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log('Chat server running at http://localhost:3001');
});
