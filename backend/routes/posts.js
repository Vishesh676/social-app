const express = require("express");
const Post = require("../models/Post");
const auth = require("../middleware/auth");

const router = express.Router();

// POST /api/posts 
router.post("/", auth, async (req, res) => {
  try {
    const { text, image } = req.body;

    if (!text?.trim() && !image)
      return res.status(400).json({ message: "Text or image one is mandatory" });

    const post = await Post.create({
      user: req.user.id,
      username: req.user.username,
      text: text?.trim() || "",
      image: image || "",
    });

    res.status(201).json(post);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/posts?page=1&limit=5&sort=liked :  (pagination + filter)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    // filter chips ke hisaab se sorting
    let sort = { createdAt: -1 }; // default: sabse naya pehle
    if (req.query.sort === "liked") sort = { likesCount: -1, createdAt: -1 };
    if (req.query.sort === "commented") sort = { commentsCount: -1, createdAt: -1 };

    const total = await Post.countDocuments();
    const posts = await Post.aggregate([
      {
        $addFields: {
          likesCount: { $size: "$likes" },
          commentsCount: { $size: "$comments" },
        },
      },
      { $sort: sort },
      { $skip: (page - 1) * limit },
      { $limit: limit },
    ]);

    res.json({ posts, page, hasMore: page * limit < total });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/posts/:id/like : like/unlike toggle
router.put("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post nahi mili" });

    const index = post.likes.findIndex(
      (l) => l.userId.toString() === req.user.id
    );

    if (index === -1) {
      post.likes.push({ userId: req.user.id, username: req.user.username });
    } else {
      post.likes.splice(index, 1); // 
    }

    await post.save();
    res.json(post);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/posts/:id/comment
router.post("/:id/comment", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim())
      return res.status(400).json({ message: "Comment is not empty" });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post is not found " });

    post.comments.push({
      userId: req.user.id,
      username: req.user.username,
      text: text.trim(),
    });

    await post.save();
    res.json(post);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;