// This file is the backend server. 
// To run this:
// 1. Initialize a new npm project in a separate folder or root.
// 2. Install dependencies: npm install ws @types/ws uuid @types/uuid
// 3. Run with: npx ts-node backend/server.ts

import { WebSocketServer, WebSocket } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { IncomingMessage } from 'http';

// Types
enum MessageType {
  JOIN = 'JOIN',
  UPDATE = 'UPDATE',
  SYNC = 'SYNC',
  COUNT = 'COUNT',
}

interface Room {
  id: string;
  clients: Set<WebSocket>;
  content: string;
  lastActive: number;
}

// Support deployment port or default to 8080
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 8080;
const wss = new WebSocketServer({ port: PORT });

// In-memory room storage
const rooms = new Map<string, Room>();

// Cleanup interval (remove empty rooms after inactivity)
const CLEANUP_INTERVAL = 30000; // 30 seconds
const ROOM_TIMEOUT = 1000 * 60 * 60; // 1 hour

console.log(`SyncBoard Backend started on port ${PORT}`);

wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
  let currentRoomId: string | null = null;

  console.log('Client connected');

  ws.on('message', (message: string) => {
    try {
      const data = JSON.parse(message);
      
      switch (data.type) {
        case MessageType.JOIN:
          handleJoin(ws, data.roomId);
          currentRoomId = data.roomId;
          break;
        case MessageType.UPDATE:
          handleUpdate(ws, data.roomId, data.payload);
          break;
      }
    } catch (e) {
      console.error('Error parsing message:', e);
    }
  });

  ws.on('close', () => {
    if (currentRoomId) {
      handleLeave(ws, currentRoomId);
    }
    console.log('Client disconnected');
  });
});

function handleJoin(ws: WebSocket, roomId: string) {
  // Create room if it doesn't exist
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      clients: new Set(),
      content: '', // Start empty
      lastActive: Date.now()
    });
    console.log(`Room created: ${roomId}`);
  }

  const room = rooms.get(roomId)!;
  room.clients.add(ws);
  room.lastActive = Date.now();

  // 1. Send current content to the new joiner
  ws.send(JSON.stringify({
    type: MessageType.SYNC,
    payload: room.content
  }));

  // 2. Broadcast new user count to everyone in the room
  broadcastCount(room);
}

function handleUpdate(sender: WebSocket, roomId: string, newContent: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.content = newContent;
  room.lastActive = Date.now();

  // Broadcast to ALL OTHER clients in the room
  room.clients.forEach(client => {
    if (client !== sender && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: MessageType.UPDATE,
        payload: newContent
      }));
    }
  });
}

function handleLeave(ws: WebSocket, roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.clients.delete(ws);
  
  // Broadcast new count
  broadcastCount(room);

  // If room is empty, we could delete immediately, or rely on cleanup
  if (room.clients.size === 0) {
    console.log(`Room ${roomId} is empty.`);
  }
}

function broadcastCount(room: Room) {
  const count = room.clients.size;
  const message = JSON.stringify({
    type: MessageType.COUNT,
    payload: count
  });

  room.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Cleanup job
setInterval(() => {
  const now = Date.now();
  rooms.forEach((room, roomId) => {
    if (room.clients.size === 0 && (now - room.lastActive > ROOM_TIMEOUT)) {
      rooms.delete(roomId);
      console.log(`Room ${roomId} deleted due to inactivity.`);
    }
  });
}, CLEANUP_INTERVAL);