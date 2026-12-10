import EmailHistory from '../models/EmailHistory.js';
import { AppError } from '../middleware/errorMiddleware.js';

export const getHistory = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };

    if (req.query.type && ['generate', 'rewrite', 'reply'].includes(req.query.type)) {
      filter.operationType = req.query.type;
    }

    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);

    const items = await EmailHistory.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      count: items.length,
      history: items,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteHistoryItem = async (req, res, next) => {
  try {
    const item = await EmailHistory.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!item) {
      throw new AppError('Email history item not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Email history item deleted.',
      id: req.params.id,
    });
  } catch (err) {
    next(err);
  }
};
