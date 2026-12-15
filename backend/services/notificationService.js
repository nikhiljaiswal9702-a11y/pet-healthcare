const Notification = require('../models/Notification');

exports.notify = async (userId, { type, title, message, link, dedupeKey }) => {
  try {
    if (dedupeKey) {
      await Notification.updateOne(
        { user: userId, dedupeKey },
        { $setOnInsert: { user: userId, type, title, message, link, dedupeKey } },
        { upsert: true }
      );
    } else {
      await Notification.create({ user: userId, type, title, message, link });
    }
  } catch (e) {
    console.error('notify failed:', e.message); // notifications must never break the main request
  }
};
