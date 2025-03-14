import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import config from './config';
import DisplayController from './controllers/DisplayController';
import DisplayManager from './core/DisplayManager';
import setupDisplayRoutes from './routes/displayRoutes';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server);

const displayManager = new DisplayManager(io);
const displayController = new DisplayController(displayManager);

// Serve static files (client and controller)
app.use(express.static('public'));
app.use('/js/dist', express.static('client/js/dist')); // Serve compiled client JS
app.use(express.static('client')); // serve client index.html

// Setup WebSocket routes
setupDisplayRoutes(io, displayController);

server.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
});
