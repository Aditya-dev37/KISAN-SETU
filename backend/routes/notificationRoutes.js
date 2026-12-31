import express from 'express';
import { 
  getNotifications, 
  markNotificationRead, 
  markAllNotificationsRead, 
  clearNotifications 
} from '../controllers/notificationController.js';

const router = express.Router();

router.get('/', getNotifications);
router.post('/mark-all-read', markAllNotificationsRead);
router.post('/:id/read', markNotificationRead);
router.post('/clear', clearNotifications);

export default router;
