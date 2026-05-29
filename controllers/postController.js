const Post = require('../models/Post');
const Comment = require('../models/Comment');

const formatPost = async (post) => {
  const commentsCount = await Comment.countDocuments({ postId: post._id });

  return {
    _id: post._id,
    title: post.title,
    content: post.content,
    author: post.author,
    authorId: post.authorId,
    date: post.date,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    commentsCount
  };
};

exports.getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    const formattedPosts = await Promise.all(posts.map(formatPost));

    return res.json({ success: true, posts: formattedPosts });
  } catch (error) {
    next(error);
  }
};

exports.getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comments = await Comment.find({ postId: post._id }).sort({ createdAt: 1 });

    return res.json({
      success: true,
      post: {
        _id: post._id,
        title: post.title,
        content: post.content,
        author: post.author,
        authorId: post.authorId,
        date: post.date,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt
      },
      comments
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ authorId: req.user.id }).sort({ createdAt: -1 });
    const formattedPosts = await Promise.all(posts.map(formatPost));

    return res.json({ success: true, posts: formattedPosts });
  } catch (error) {
    next(error);
  }
};

exports.createPost = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const newPost = await Post.create({
      title: title.trim(),
      content: content.trim(),
      author: req.user.username,
      authorId: req.user.id,
      date: new Date()
    });

    return res.status(201).json({
      success: true,
      post: {
        _id: newPost._id,
        title: newPost.title,
        content: newPost.content,
        author: newPost.author,
        authorId: newPost.authorId,
        date: newPost.date
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only edit your own posts' });
    }

    const { title, content } = req.body;

    if (!title && !content) {
      return res.status(400).json({ success: false, message: 'At least one field must be updated' });
    }

    if (title) post.title = title.trim();
    if (content) post.content = content.trim();

    await post.save();

    return res.json({
      success: true,
      post: {
        _id: post._id,
        title: post.title,
        content: post.content,
        author: post.author,
        authorId: post.authorId,
        date: post.date
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own posts' });
    }

    await Comment.deleteMany({ postId: post._id });
    await post.deleteOne();

    return res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};
