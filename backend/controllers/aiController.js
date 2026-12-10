import EmailHistory from '../models/EmailHistory.js';
import {
  generateEmailWithAI,
  rewriteEmailWithAI,
  generateReplyWithAI,
} from '../services/groqService.js';
import {
  ALLOWED_TONES,
  ALLOWED_LENGTHS,
  validateRequiredString,
  validateEnum,
} from '../utils/validation.js';

const saveAndRespond = async (res, { userId, operationType, prompt, tone, subject, body }) => {
  const historyRecord = await EmailHistory.create({
    userId,
    operationType,
    prompt,
    tone,
    subject,
    generatedContent: body,
  });

  res.status(200).json({
    success: true,
    email: {
      id: historyRecord._id,
      operationType: historyRecord.operationType,
      tone: historyRecord.tone,
      subject: historyRecord.subject,
      body: historyRecord.generatedContent,
      createdAt: historyRecord.createdAt,
    },
  });
};

export const generateEmail = async (req, res, next) => {
  try {
    const purpose = validateRequiredString(req.body.purpose, 'Email purpose', 3, 4000);
    const tone = validateEnum(req.body.tone, ALLOWED_TONES, 'tone', 'Professional');
    const length = validateEnum(req.body.length, ALLOWED_LENGTHS, 'length', 'Medium');
    const recipient = typeof req.body.recipient === 'string' ? req.body.recipient.trim() : '';
    const subject = typeof req.body.subject === 'string' ? req.body.subject.trim() : '';

    const result = await generateEmailWithAI({
      purpose,
      recipient,
      subject,
      tone,
      length,
    });

    await saveAndRespond(res, {
      userId: req.user._id,
      operationType: 'generate',
      prompt: purpose,
      tone,
      subject: result.subject,
      body: result.body,
    });
  } catch (err) {
    next(err);
  }
};

export const rewriteEmail = async (req, res, next) => {
  try {
    const originalEmail = validateRequiredString(
      req.body.originalEmail,
      'Original email',
      5,
      8000
    );
    const tone = validateEnum(req.body.tone, ALLOWED_TONES, 'tone', 'Professional');
    const instructions =
      typeof req.body.instructions === 'string' ? req.body.instructions.trim() : '';

    const result = await rewriteEmailWithAI({
      originalEmail,
      tone,
      instructions,
    });

    await saveAndRespond(res, {
      userId: req.user._id,
      operationType: 'rewrite',
      prompt: originalEmail,
      tone,
      subject: result.subject,
      body: result.body,
    });
  } catch (err) {
    next(err);
  }
};

export const generateReply = async (req, res, next) => {
  try {
    const receivedEmail = validateRequiredString(
      req.body.receivedEmail,
      'Received email',
      5,
      8000
    );
    const instructions = validateRequiredString(
      req.body.instructions,
      'Reply instructions',
      3,
      4000
    );
    const tone = validateEnum(req.body.tone, ALLOWED_TONES, 'tone', 'Professional');

    const result = await generateReplyWithAI({
      receivedEmail,
      instructions,
      tone,
    });

    await saveAndRespond(res, {
      userId: req.user._id,
      operationType: 'reply',
      prompt: instructions,
      tone,
      subject: result.subject,
      body: result.body,
    });
  } catch (err) {
    next(err);
  }
};
