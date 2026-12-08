const express = require('express');
const router = express.Router();
const {
  getMessages,
  sendMessage,
  markDelivered,
  markSeen,
  deleteMessage,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/:userId', protect, getMessages);
router.post('/', protect, sendMessage);
router.put('/delivered/:userId', protect, markDelivered);
router.put('/seen/:userId', protect, markSeen);
router.delete('/:id', protect, deleteMessage);

// Image upload endpoint - returns the public URL of the stored file
router.post('/upload', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file received' });
  }
  const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  return res.status(201).json({ success: true, message: 'Image uploaded', imageUrl });
});

module.exports = router;
