import express from 'express';
import { requireAuth } from '../middleware/auth';
import { createBookingAdmin, updateBooking, deleteBooking, saveAvailability, importGoogleCalendarSlots } from '../controllers/bookings.controller';

const router = express.Router();

router.use(requireAuth);

router.post('/', createBookingAdmin);
router.patch('/:id', updateBooking);
router.delete('/:id', deleteBooking);
router.post('/availability', saveAvailability);
router.post('/google-sync', importGoogleCalendarSlots);

export default router;
