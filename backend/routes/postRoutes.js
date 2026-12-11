const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

// Authentication Middleware
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access denied. Login required.' });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'blog_demo_secret'
        );

        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// CREATE POST
router.post('/', verifyToken, (req, res) => {
    const { title, content } = req.body;
    const userId = req.user.id;

    if (!title || !content) {
        return res.status(400).json({ message: 'Title and content are required' });
    }

    db.query(
        'INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)',
        [userId, title, content],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Failed to create post' });
            }

            res.status(201).json({
                message: 'Blog post created successfully!',
                postId: result.insertId
            });
        }
    );
});

// GET ALL POSTS
router.get('/', (req, res) => {
    db.query(
        `SELECT posts.*, users.username
         FROM posts
         JOIN users ON posts.user_id = users.id
         ORDER BY posts.created_at DESC`,
        (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Failed to fetch posts' });
            }

            res.json(results);
        }
    );
});

// GET SINGLE POST
router.get('/:id', (req, res) => {
    db.query(
        `SELECT posts.*, users.username
         FROM posts
         JOIN users ON posts.user_id = users.id
         WHERE posts.id = ?`,
        [req.params.id],
        (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }

            if (results.length === 0) {
                return res.status(404).json({ message: 'Post not found' });
            }

            res.json(results[0]);
        }
    );
});

// UPDATE POST
router.put('/:id', verifyToken, (req, res) => {
    const { title, content } = req.body;

    db.query(
        'UPDATE posts SET title = ?, content = ? WHERE id = ? AND user_id = ?',
        [title, content, req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Failed to update post' });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Post not found or unauthorized' });
            }

            res.json({ message: 'Post updated successfully!' });
        }
    );
});

// DELETE POST
router.delete('/:id', verifyToken, (req, res) => {
    db.query(
        'DELETE FROM posts WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Failed to delete post' });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Post not found or unauthorized' });
            }

            res.json({ message: 'Post deleted successfully!' });
        }
    );
});

module.exports = router;