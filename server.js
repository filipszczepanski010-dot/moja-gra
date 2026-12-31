const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.static('public'));

let players = {};
let blocks = []; // Lista postawionych bloków

io.on('connection', (socket) => {
    // Nowy gracz dołącza
    players[socket.id] = { x: 0, y: 1, z: 0 };
    
    // Wyślij nowemu graczowi obecny stan świata i innych graczy
    socket.emit('initWorld', { players, blocks });
    socket.broadcast.emit('playerJoined', { id: socket.id, pos: players[socket.id] });

    // Aktualizacja ruchu gracza
    socket.on('move', (pos) => {
        if (players[socket.id]) {
            players[socket.id] = pos;
            socket.broadcast.emit('playerMoved', { id: socket.id, pos });
        }
    });

    // Postawienie nowego bloku
    socket.on('placeBlock', (block) => {
        blocks.push(block);
        io.emit('blockPlaced', block);
    });

    // Rozłączenie gracza
    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('playerLeft', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Serwer działa na porcie ${PORT}`));
