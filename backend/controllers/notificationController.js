import { notifications as initialNotifications } from '../mock/notifications.js';

let notificationsData = [...initialNotifications];

export const getNotifications = (req, res) => {
  try {
    const { type, role } = req.query;
    let list = [...notificationsData];

    if (role && role !== 'All') {
      const lowerRole = role.toLowerCase();
      list = list.filter(n => !n.targetRole || n.targetRole.toLowerCase() === lowerRole || n.targetRole === 'all');
    }

    if (type && type !== 'All') {
      list = list.filter(n => n.type.toLowerCase() === type.toLowerCase());
    }

    return res.status(200).json({
      success: true,
      data: list,
      unreadCount: list.filter(n => !n.read).length
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch notifications"
    });
  }
};

export const markNotificationRead = (req, res) => {
  try {
    const { id } = req.params;
    notificationsData = notificationsData.map(n => n.id === id ? { ...n, read: true } : n);
    return res.status(200).json({
      success: true,
      message: "Notification marked read",
      data: notificationsData
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to mark notification read"
    });
  }
};

export const markAllNotificationsRead = (req, res) => {
  try {
    const { role } = req.query;
    notificationsData = notificationsData.map(n => {
      if (!role || role === 'All' || !n.targetRole || n.targetRole.toLowerCase() === role.toLowerCase()) {
        return { ...n, read: true };
      }
      return n;
    });
    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      data: notificationsData
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to mark notifications read"
    });
  }
};

export const clearNotifications = (req, res) => {
  try {
    const { role } = req.query;
    if (role && role !== 'All') {
      const lowerRole = role.toLowerCase();
      notificationsData = notificationsData.filter(n => n.targetRole && n.targetRole.toLowerCase() !== lowerRole);
    } else {
      notificationsData = [];
    }
    return res.status(200).json({
      success: true,
      message: "Notifications cleared",
      data: notificationsData
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to clear notifications"
    });
  }
};
