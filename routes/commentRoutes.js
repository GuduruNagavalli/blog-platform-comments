const express = require('express');
const { getComments, addComment } = require('../controllers/commentController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/:postId/comments', getComments);
router.post('/:postId/comments', auth, addComment);

module.exports = router;
