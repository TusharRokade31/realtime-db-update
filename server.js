require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Client } = require('pg');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static client files
app.use(express.static(path.join(__dirname, 'public')));

// Set up PostgreSQL Client
const pgClient = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function startSystem() {
    try {
        await pgClient.connect();
        console.log('Connected to PostgreSQL database');

        // Listen to the channel we defined in our SQL trigger
        await pgClient.query('LISTEN orders_channel');

        // Handle incoming notifications from Postgres
        pgClient.on('notification', (msg) => {
            const payload = JSON.parse(msg.payload);
            console.log('Database Change Detected:', payload);
            
            // Push the update to all connected web clients
            io.emit('db_update', payload);
        });

    } catch (err) {
        console.error('Database connection error:', err);
    }
}

// Socket.io connection handler
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // Optional: You could fetch and send the initial DB state here
    
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    startSystem();
});