const Comment = require('../models/Comment');
const Post = require('../models/Post');

exports.getComments = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comments = await Comment.find({ postId: req.params.postId }).sort({ createdAt: 1 });

    return res.json({ success: true, comments });
  } catch (error) {
    next(error);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comment = await Comment.create({
      postId: post._id,
      author: req.user.username,
      authorId: req.user.id,
      content: content.trim(),
      createdAt: new Date()
    });

    return res.status(201).json({ success: true, comment });
  } catch (error) {
    next(error);
  }
};
