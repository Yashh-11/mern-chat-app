const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { asyncHandler } = require('../utils/helpers');

/**
 * @desc    List every registered user except the logged-in one,
 *          each with the last message and unread count for the friend list.
 * @route   GET /api/users
 * @access  Private
 */
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id } }).sort({ name: 1 });

  const conversations = await Conversation.find({ participants: req.user._id });
  const byPartner = new Map();
  conversations.forEach((c) => {
    const partner = c.participants.find((p) => p.toString() !== req.user._id.toString());
    if (partner) byPartner.set(partner.toString(), c);
  });

  const payload = users.map((u) => {
    const convo = byPartner.get(u._id.toString());
    const unread = convo && convo.unreadCounts ? convo.unreadCounts.get(req.user._id.toString()) || 0 : 0;
    return {
      ...u.toPublicJSON(),
      lastMessage: convo ? convo.lastMessageText : '',
      lastMessageAt: convo ? convo.lastMessageAt : null,
      lastMessageSender: convo ? convo.lastMessageSender : null,
      unreadCount: unread,
    };
  });

  // Most recent conversations first, then alphabetical
  payload.sort((a, b) => {
    if (a.lastMessageAt && b.lastMessageAt) return new Date(b.lastMessageAt) - new Date(a.lastMessageAt);
    if (a.lastMessageAt) return -1;
    if (b.lastMessageAt) return 1;
    return a.name.localeCompare(b.name);
  });

  return res.json({ success: true, count: payload.length, users: payload });
});

/**
 * @desc    Get a single user's public profile
 * @route   GET /api/users/:id
 * @access  Private
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  return res.json({ success: true, user: user.toPublicJSON() });
});

/**
 * @desc    Search registered users by name or email
 * @route   GET /api/users/search?q=term
 * @access  Private
 */
const searchUsers = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.json({ success: true, count: 0, users: [] });
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const users = await User.find({
    _id: { $ne: req.user._id },
    $or: [{ name: regex }, { email: regex }],
  }).limit(30);

  return res.json({ success: true, count: users.length, users: users.map((u) => u.toPublicJSON()) });
});

module.exports = { getUsers, getUserById, searchUsers };
