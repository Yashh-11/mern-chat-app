const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    // Exactly two participants for a 1-to-1 chat
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
    // Denormalised copy of the last message so the friend list renders in one query
    lastMessageText: { type: String, default: '' },
    lastMessageAt: { type: Date, default: null },
    lastMessageSender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // How many messages the given participant has not read yet
    unreadCounts: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });

module.exports = mongoose.model('Conversation', conversationSchema);
