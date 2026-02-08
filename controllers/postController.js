const Post = require('../models/Post');

const createPost = async (req, res, next) => {
  const { title, content, category, imageUrl } = req.body;
  try {
    const post = new Post({ 
      title, 
      content, 
      category, 
      imageUrl,
      author: req.user.id 
    });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
};

const getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find().populate('author', 'username');
    res.json(posts);
  } catch (err) {
    next(err);
  }
};

const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username');
    if (!post) {
      const error = new Error('Post not found');
      error.status = 404;
      return next(error);
    }
    res.json(post);
  } catch (err) {
    next(err);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      const error = new Error('Post not found');
      error.status = 404;
      return next(error);
    }
    
    if (post.author.toString() !== req.user.id) {
      const error = new Error('Not authorized to update this post');
      error.status = 401;
      return next(error);
    }

    const updated = await Post.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      const error = new Error('Post not found');
      error.status = 404;
      return next(error);
    }
    
    if (post.author.toString() !== req.user.id) {
      const error = new Error('Not authorized to delete this post');
      error.status = 401;
      return next(error);
    }

    await post.deleteOne();
    res.json({ msg: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createPost, getPosts, getPost, updatePost, deletePost };