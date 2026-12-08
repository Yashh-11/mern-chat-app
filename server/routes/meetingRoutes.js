const express = require('express');
const router = express.Router();
const {
  createMeeting,
  getMeeting,
  joinMeeting,
  listMeetings,
  endMeeting,
} = require('../controllers/meetingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createMeeting);
router.get('/', protect, listMeetings);
router.get('/:roomId', protect, getMeeting);
router.post('/:roomId/join', protect, joinMeeting);
router.put('/:roomId/end', protect, endMeeting);

module.exports = router;
