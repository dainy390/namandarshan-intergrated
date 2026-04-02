const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer for Image Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../public/uploads/posts');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'post-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp|gif/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) return cb(null, true);
    cb(new Error("Only images are allowed!"));
  }
});

// GET: Fetch all posts (DB)
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST: Create a new post
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { userId, userName, userAvatar, description, templeName, placeName, stateName } = req.body;
    
    if (!userId || !userName) {
      return res.status(400).json({ message: "UserId and UserName are required." });
    }

    const newPost = new Post({
      userId,
      userName,
      userAvatar,
      description,
      templeName,
      placeName,
      stateName,
      image: req.file ? `/uploads/posts/${req.file.filename}` : null,
      likes: Math.floor(Math.random() * 50) + 10,
      targetLikes: Math.floor(Math.random() * 101) + 400
    });

    const savedPost = await newPost.save();
    
    // Emit via Socket.io if available (optional enhancement)
    const io = req.app.get('io');
    if (io) {
      io.emit('wall_post_global', savedPost);
    }

    res.status(201).json(savedPost);
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(400).json({ message: err.message });
  }
});

// DELETE: Delete a post
router.delete('/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    
    // Delete physical image file
    if (post.image && !post.image.startsWith('http')) {
      const imagePath = path.join(__dirname, '../../public', post.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    // Emit via Socket.io if available
    const io = req.app.get('io');
    if (io) {
      io.emit('wall_post_deleted', req.params.id);
    }
    
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH: Like a post
router.patch('/:id/like', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    
    post.likes += 1;
    await post.save();
    
    // Emit via Socket.io if available
    const io = req.app.get('io');
    if (io) {
      io.emit('wall_like_global', { postId: req.params.id, likes: post.likes });
    }

    res.json({ likes: post.likes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
