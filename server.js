const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.static('public'));

let players = {};
let blocks = [];

io.on('connection', (socket) => {
    players[socket.id] = { x: 0, y: 1, z: 0, skin: '#FF5722' };
    socket.emit('initWorld', { players, blocks });
    socket.broadcast.emit('playerJoined', { id: socket.id, data: players[socket.id] });

    socket.on('setSkin', (skin) => {
        if (players[socket.id]) {
            players[socket.id].skin = skin;
            io.emit('playerSkinChanged', { id: socket.id, skin });
        }
    });

    socket.on('move', (pos) => {
        if (players[socket.id]) {
            players[socket.id].x = pos.x;
            players[socket.id].y = pos.y;
            players[socket.id].z = pos.z;
            socket.broadcast.emit('playerMoved', { id: socket.id, pos });
        }
    });

    socket.on('placeBlock', (block) => {
        blocks.push(block);
        io.emit('blockPlaced', block);
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('playerLeft', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Serwer działa na porcie ${PORT}`));
