
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const db = require('./db');

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get('/', (req, res) => {
    res.send('Blog Platform Backend is Running!');
});

// Test Route
app.get('/test', (req, res) => {
    res.send('Test route working!');
});

// Authentication Routes
app.use('/api/auth', authRoutes);

// Blog Post Routes
app.use('/api/posts', postRoutes);

// Server
const PORT = 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
