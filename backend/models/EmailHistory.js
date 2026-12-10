import mongoose from 'mongoose';

const emailHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    operationType: {
      type: String,
      enum: ['generate', 'rewrite', 'reply'],
      required: true,
    },
    prompt: {
      type: String,
      required: true,
      trim: true,
    },
    tone: {
      type: String,
      enum: ['Professional', 'Formal', 'Friendly', 'Casual'],
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    generatedContent: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

const EmailHistory = mongoose.model('EmailHistory', emailHistorySchema);
export default EmailHistory;
