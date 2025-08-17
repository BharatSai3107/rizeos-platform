const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: [true, 'Room ID is required'],
    index: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender is required']
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    maxlength: [2000, 'Message content cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['text', 'image', 'file', 'system'],
    default: 'text'
  },
  readBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  metadata: {
    fileName: String,
    fileSize: Number,
    fileType: String,
    imageUrl: String
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date,
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for read status
messageSchema.virtual('isRead').get(function() {
  return this.readBy.length > 0;
});

// Index for efficient querying
messageSchema.index({ roomId: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });

// Pre-save middleware to add sender to readBy
messageSchema.pre('save', function(next) {
  if (this.isNew && !this.readBy.includes(this.sender)) {
    this.readBy.push(this.sender);
  }
  next();
});

// Static method to get unread count
messageSchema.statics.getUnreadCount = function(userId, roomId) {
  return this.countDocuments({
    roomId,
    sender: { $ne: userId },
    readBy: { $ne: userId }
  });
};

// Static method to mark messages as read
messageSchema.statics.markAsRead = function(roomId, userId) {
  return this.updateMany(
    {
      roomId,
      sender: { $ne: userId },
      readBy: { $ne: userId }
    },
    {
      $push: { readBy: userId }
    }
  );
};

module.exports = mongoose.model('Message', messageSchema);
