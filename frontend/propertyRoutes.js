import express from 'express';
import {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  searchProperties
} from '../controllers/propertyController.js';

const router = express.Router();

// Search route must come BEFORE /:id to prevent "search" being treated as an ID
router.get('/search', searchProperties);

// CRUD routes
router.get('/', getProperties);
router.get('/:id', getPropertyById);
router.post('/', createProperty);
router.put('/:id', updateProperty);
router.delete('/:id', deleteProperty);

export default router;