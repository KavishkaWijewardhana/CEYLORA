import Notification from '../models/Notification.js';

/**
 * Persists an in-app notification for a user without failing the primary transaction if logging errors.
 */
export const createNotification = async ({ recipient, type = 'system', title, message, link = '' }) => {
  if (!recipient) return null;
  try {
    return await Notification.create({
      recipient,
      type,
      title,
      message,
      link,
    });
  } catch (err) {
    console.error('Notification creation failed:', err.message);
    return null;
  }
};
