const Notification = require('../models/Notification');
const { ApiError, asyncHandler, isId } = require('../utils/helpers');
const reminders = require('../services/reminderService');

exports.list = asyncHandler(async (req, res) => {
  if (req.query.refresh !== 'false') await reminders.run(req.user._id).catch((e) => console.error('reminders:', e.message));
  const q = { user: req.user._id };
  if (req.query.unread === 'true') q.isRead = false;
  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const [data, unreadCount] = await Promise.all([
    Notification.find(q).sort('-createdAt').limit(limit),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);
  res.json({ data, unreadCount });
});

exports.markRead = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid notification id');
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true }, { new: true });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ data: n });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'All notifications marked as read' });
});

exports.remove = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid notification id');
  const n = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ message: 'Deleted' });
});
