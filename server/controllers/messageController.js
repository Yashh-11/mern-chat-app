const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

/**
 * Find the 1-to-1 conversation between two users, creating it if needed.
 */
const findOrCreateConversation = async (userA, userB) => {
  let convo = await Conversation.findOne({
    participants: { $all: [userA, userB], $size: 2 },
  });

  if (!convo) {
    convo = await Conversation.create({
      participants: [userA, userB],
      unreadCounts: { [userA.toString()]: 0, [userB.toString()]: 0 },
    });
  }
  return convo;
};

/**
 * @desc    Load the full chat history with one friend
 * @route   GET /api/messages/:userId
 * @access  Private
 */
const getMessages = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid user id' });
  }

  const convo = await findOrCreateConversation(req.user._id, userId);

  const messages = await Message.find({ conversation: convo._id })
    .sort({ createdAt: 1 })
    .populate('sender', 'name email avatar')
    .populate('receiver', 'name email avatar');

  return res.json({ success: true, conversationId: convo._id, count: messages.length, messages });
});

/**
 * @desc    Send a message (text, emoji or image) to a friend
 * @route   POST /api/messages
 * @access  Private
 */
const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, text, type, imageUrl } = req.body;

  if (!receiverId) {
    return res.status(400).json({ success: false, message: 'receiverId is required' });
  }
  if (!mongoose.Types.ObjectId.isValid(receiverId)) {
    return res.status(400).json({ success: false, message: 'Invalid receiver id' });
  }
  if (receiverId === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: 'You cannot message yourself' });
  }

  const receiver = await User.findById(receiverId);
  if (!receiver) {
    return res.status(404).json({ success: false, message: 'Receiver not found' });
  }

  const messageType = type || (imageUrl ? 'image' : 'text');
  if (messageType === 'text' && (!text || !text.trim())) {
    return res.status(400).json({ success: false, message: 'Message text cannot be empty' });
  }
  if (messageType === 'image' && !imageUrl) {
    return res.status(400).json({ success: false, message: 'imageUrl is required for image messages' });
  }

  const convo = await findOrCreateConversation(req.user._id, receiverId);

  const message = await Message.create({
    conversation: convo._id,
    sender: req.user._id,
    receiver: receiverId,
    type: messageType,
    text: text ? text.trim() : '',
    imageUrl: imageUrl || '',
    status: 'sent',
  });

  // Update the conversation summary + unread counter for the receiver
  convo.lastMessage = message._id;
  convo.lastMessageText = messageType === 'image' ? '📷 Photo' : message.text;
  convo.lastMessageAt = message.createdAt;
  convo.lastMessageSender = req.user._id;
  const currentUnread = convo.unreadCounts.get(receiverId) || 0;
  convo.unreadCounts.set(receiverId, currentUnread + 1);
  await convo.save();

  const populated = await message.populate([
    { path: 'sender', select: 'name email avatar' },
    { path: 'receiver', select: 'name email avatar' },
  ]);

  return res.status(201).json({ success: true, message: 'Message sent', data: populated });
});

/**
 * @desc    Mark every message from a friend as delivered
 * @route   PUT /api/messages/delivered/:userId
 * @access  Private
 */
const markDelivered = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const convo = await findOrCreateConversation(req.user._id, userId);

  const result = await Message.updateMany(
    { conversation: convo._id, receiver: req.user._id, status: 'sent' },
    { $set: { status: 'delivered', deliveredAt: new Date() } }
  );

  return res.json({ success: true, modified: result.modifiedCount });
});

/**
 * @desc    Mark every message from a friend as seen and clear the unread badge
 * @route   PUT /api/messages/seen/:userId
 * @access  Private
 */
const markSeen = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const convo = await findOrCreateConversation(req.user._id, userId);

  const result = await Message.updateMany(
    { conversation: convo._id, receiver: req.user._id, status: { $ne: 'seen' } },
    { $set: { status: 'seen', seenAt: new Date() } }
  );

  convo.unreadCounts.set(req.user._id.toString(), 0);
  await convo.save();

  return res.json({ success: true, modified: result.modifiedCount });
});

/**
 * @desc    Delete a single message (only the sender may do this)
 * @route   DELETE /api/messages/:id
 * @access  Private
 */
const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }
  if (message.sender.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only delete your own messages' });
  }

  await message.deleteOne();
  return res.json({ success: true, message: 'Message deleted' });
});

module.exports = {
  getMessages,
  sendMessage,
  markDelivered,
  markSeen,
  deleteMessage,
  findOrCreateConversation,
};
