// Server setup and initialization
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");

// Create an Express app and an HTTP server
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS enabled for development
const io = socketIo(server, {
  cors: {
    origin: "*", // Allow all origins for development
  },
});

// Store player data in an object with socket IDs as keys
let players = {};

// Handle new connections
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Initialize new player with default position (0, 0, 0)
  players[socket.id] = { x: 0, y: 0, z: 0 };

  // Emit the updated players list to all connected clients
  io.emit("players", players);

  // Handle player movement updates
  socket.on("move", (position) => {
    // Update the player's position in the players object
    players[socket.id] = position;

    // Broadcast the updated players list to all connected clients
    io.emit("players", players);
  });

  // Handle disconnections
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    // Remove the disconnected player from the players object
    delete players[socket.id];

    // Emit the updated players list to all connected clients
    io.emit("players", players);
  });
});

// Start the server and listen on port 3001
server.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});
