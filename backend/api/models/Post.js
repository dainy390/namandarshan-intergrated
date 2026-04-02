const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userAvatar: { type: String },
  description: { type: String },
  image: { type: String }, // Path to image or absolute URL
  templeName: { type: String },
  placeName: { type: String },
  stateName: { type: String },
  likes: { type: Number, default: 0 },
  targetLikes: { type: Number, default: 400 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Post", PostSchema);
