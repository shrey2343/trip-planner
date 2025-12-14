import express from 'express';
import {
  createDestination,
  getDestinations,
  getPopularDestinations,
  getDestinationById,
  updateDestination,
  deleteDestination
} from '../controllers/destinationController.js';

const router = express.Router();

// Public routes (no authentication required)
router.get('/', getDestinations);
router.get('/popular', getPopularDestinations);
router.get('/:id', getDestinationById);

// Admin routes (authentication required)
router.post('/', createDestination);
router.put('/:id', updateDestination);
router.delete('/:id', deleteDestination);

export default router;
