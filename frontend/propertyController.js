import Property from '../models/Property.js';
import { Op } from 'sequelize';

// Get all properties
export const getProperties = async (req, res) => {
  try {
    const properties = await Property.findAll();
    res.status(200).json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch properties', error: error.message });
  }
};

// Get single property by ID
export const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.status(200).json(property);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch property', error: error.message });
  }
};

// Add a new property
export const createProperty = async (req, res) => {
  try {
    const newProperty = await Property.create(req.body);
    res.status(201).json(newProperty);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create property', error: error.message });
  }
};

// Update an existing property
export const updateProperty = async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    
    await property.update(req.body);
    res.status(200).json(property);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update property', error: error.message });
  }
};

// Delete a property
export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    
    await property.destroy();
    res.status(200).json({ message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete property', error: error.message });
  }
};

// Search properties by title or location
export const searchProperties = async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return getProperties(req, res); // If no query, return all
    }

    const properties = await Property.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${q}%` } },
          { location: { [Op.like]: `%${q}%` } },
        ]
      }
    });
    res.status(200).json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
};