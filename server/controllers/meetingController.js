const Meeting = require('../models/Meeting');
const { asyncHandler, generateRoomId } = require('../utils/helpers');

/**
 * @desc    Create a new meeting room
 * @route   POST /api/meetings
 * @access  Private
 */
const createMeeting = asyncHandler(async (req, res) => {
  const { title } = req.body;

  let roomId = generateRoomId();
  // Extremely unlikely, but make sure the id is unique
  while (await Meeting.findOne({ roomId })) {
    roomId = generateRoomId();
  }

  const meeting = await Meeting.create({
    roomId,
    title: title && title.trim() ? title.trim() : 'Instant meeting',
    host: req.user._id,
    participants: [req.user._id],
  });

  return res.status(201).json({ success: true, message: 'Meeting created', meeting });
});

/**
 * @desc    Get a meeting by its room id
 * @route   GET /api/meetings/:roomId
 * @access  Private
 */
const getMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ roomId: req.params.roomId })
    .populate('host', 'name email avatar')
    .populate('participants', 'name email avatar');

  if (!meeting) {
    return res.status(404).json({ success: false, message: 'Meeting not found. Check the room code and try again.' });
  }

  return res.json({ success: true, meeting });
});

/**
 * @desc    Join an existing meeting room
 * @route   POST /api/meetings/:roomId/join
 * @access  Private
 */
const joinMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ roomId: req.params.roomId });

  if (!meeting) {
    return res.status(404).json({ success: false, message: 'Meeting not found. Check the room code and try again.' });
  }

  if (!meeting.participants.some((p) => p.toString() === req.user._id.toString())) {
    meeting.participants.push(req.user._id);
    meeting.isActive = true;
    await meeting.save();
  }

  return res.json({ success: true, message: 'Joined meeting', meeting });
});

/**
 * @desc    List meetings the logged-in user has taken part in
 * @route   GET /api/meetings
 * @access  Private
 */
const listMeetings = asyncHandler(async (req, res) => {
  const meetings = await Meeting.find({ participants: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate('host', 'name email avatar');

  return res.json({ success: true, count: meetings.length, meetings });
});

/**
 * @desc    End a meeting (host only)
 * @route   PUT /api/meetings/:roomId/end
 * @access  Private
 */
const endMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ roomId: req.params.roomId });

  if (!meeting) {
    return res.status(404).json({ success: false, message: 'Meeting not found' });
  }
  if (meeting.host.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Only the host can end the meeting' });
  }

  meeting.isActive = false;
  meeting.endedAt = new Date();
  await meeting.save();

  return res.json({ success: true, message: 'Meeting ended', meeting });
});

module.exports = { createMeeting, getMeeting, joinMeeting, listMeetings, endMeeting };
