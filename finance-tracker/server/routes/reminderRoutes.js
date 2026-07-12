import express from 'express';
import {
  getReminders,
  addReminder,
  updateReminder,
  deleteReminder,
} from '../controllers/reminderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getReminders)
  .post(addReminder);

router.route('/:id')
  .put(updateReminder)
  .delete(deleteReminder);

export default router;
