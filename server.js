// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files (like your HTML) from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', socket => {
  console.log('Socket connected:', socket.id);

  // 1. Client emits 'join' with a room id (e.g., 'room-ravi-123')
  socket.on('join', roomId => {
    const clients = (io.sockets.adapter.rooms.get(roomId) || new Set()).size;
    console.log(`${socket.id} joining ${roomId} (members: ${clients})`);
    
    // Join the room
    socket.join(roomId);

    // Tell everyone else in the room that a new peer joined
    socket.to(roomId).emit('peer-joined', socket.id);
  });

  // 2. Forward signaling messages (offer, answer, ICE candidates)
  socket.on('signal', ({ roomId, data }) => {
    // broadcast to other sockets in room
    socket.to(roomId).emit('signal', { from: socket.id, data });
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
    // Inform others that this peer left
    socket.broadcast.emit('peer-left', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));