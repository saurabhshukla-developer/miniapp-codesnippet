const express = require('express');
const { body, validationResult } = require('express-validator');
const Snippet = require('../models/Snippet');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/snippets
// @desc    Get all public snippets or user's snippets
// @access  Public (for public snippets) / Private (for user's snippets)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, userId } = req.query;
    const skip = (page - 1) * limit;

    let query = { isPublic: true };
    if (userId) {
      query = { author: userId };
    }

    const snippets = await Snippet.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Snippet.countDocuments(query);

    res.json({
      snippets,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get snippets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/snippets/:id
// @desc    Get a single snippet by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id)
      .populate('author', 'name email');

    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }

    // Increment views
    snippet.views += 1;
    await snippet.save();

    res.json(snippet);
  } catch (error) {
    console.error('Get snippet error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/snippets
// @desc    Create a new snippet
// @access  Private
router.post(
  '/',
  auth,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('code').notEmpty().withMessage('Code is required'),
    body('language').optional().trim(),
    body('description').optional().trim(),
    body('isPublic').optional().isBoolean()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, code, language, description, isPublic, customization } = req.body;

      const snippet = new Snippet({
        title,
        code,
        language: language || 'javascript',
        description,
        isPublic: isPublic !== undefined ? isPublic : true,
        author: req.user._id,
        customization: customization || {}
      });

      await snippet.save();
      await snippet.populate('author', 'name email');

      res.status(201).json(snippet);
    } catch (error) {
      console.error('Create snippet error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/snippets/:id
// @desc    Update a snippet
// @access  Private
router.put(
  '/:id',
  auth,
  [
    body('title').optional().trim().notEmpty(),
    body('code').optional().notEmpty(),
    body('language').optional().trim(),
    body('description').optional().trim(),
    body('isPublic').optional().isBoolean()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const snippet = await Snippet.findById(req.params.id);

      if (!snippet) {
        return res.status(404).json({ message: 'Snippet not found' });
      }

      // Check if user is the author
      if (snippet.author.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this snippet' });
      }

      const { title, code, language, description, isPublic } = req.body;

      if (title) snippet.title = title;
      if (code) snippet.code = code;
      if (language) snippet.language = language;
      if (description !== undefined) snippet.description = description;
      if (isPublic !== undefined) snippet.isPublic = isPublic;

      await snippet.save();
      await snippet.populate('author', 'name email');

      res.json(snippet);
    } catch (error) {
      console.error('Update snippet error:', error);
      if (error.kind === 'ObjectId') {
        return res.status(404).json({ message: 'Snippet not found' });
      }
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/snippets/:id
// @desc    Delete a snippet
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id);

    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }

    // Check if user is the author
    if (snippet.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this snippet' });
    }

    await snippet.deleteOne();

    res.json({ message: 'Snippet deleted successfully' });
  } catch (error) {
    console.error('Delete snippet error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/snippets/:id/like
// @desc    Like/Unlike a snippet
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id);

    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }

    const userId = req.user._id.toString();
    const likedIndex = snippet.likedBy.findIndex(
      id => id.toString() === userId
    );

    if (likedIndex > -1) {
      // Unlike
      snippet.likedBy.splice(likedIndex, 1);
      snippet.likes = Math.max(0, snippet.likes - 1);
    } else {
      // Like
      snippet.likedBy.push(userId);
      snippet.likes += 1;
    }

    await snippet.save();

    res.json({ likes: snippet.likes, isLiked: likedIndex === -1 });
  } catch (error) {
    console.error('Like snippet error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

