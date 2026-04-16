// ========================================
// PROPERTY-MANAGER.JS - CRUD Operations
// ========================================
// Handle add/edit/delete properties
// Store in localStorage + ready for API

import { saveToStorage, getFromStorage } from './utils.js';
import { authManager } from './auth.js';

const PROPERTIES_KEY = 'realvine_properties';

class PropertyManager {
  constructor(initialProperties) {
    this.properties = getFromStorage(PROPERTIES_KEY) || initialProperties;
    this.saveProperties();
  }

  /**
   * Save all properties to storage
   */
  saveProperties() {
    saveToStorage(PROPERTIES_KEY, this.properties);
  }

  /**
   * Add new property
   */
  addProperty(propertyData) {
    if (!authManager.isAuthenticated()) {
      return { success: false, error: 'Must be logged in' };
    }

    // Validate required fields
    const required = ['title', 'price', 'location', 'beds', 'baths', 'area', 'category'];
    for (const field of required) {
      if (!propertyData[field]) {
        return { success: false, error: `${field} is required` };
      }
    }

    const newProperty = {
      id: Date.now(),
      ...propertyData,
      createdDate: new Date().toISOString(),
      createdBy: authManager.getCurrentUser().id,
      featured: false,
      views: 0,
      rating: 4.5,
      reviews: [],
      status: 'active'
    };

    this.properties.push(newProperty);
    this.saveProperties();
    authManager.addProperty(newProperty);

    return { success: true, property: newProperty };
  }

  /**
   * Edit property
   */
  editProperty(propertyId, updates) {
    if (!authManager.isAuthenticated()) {
      return { success: false, error: 'Must be logged in' };
    }

    const index = this.properties.findIndex(p => p.id === propertyId);
    if (index === -1) {
      return { success: false, error: 'Property not found' };
    }

    const property = this.properties[index];
    
    // Check if user owns the property
    if (property.createdBy !== authManager.getCurrentUser().id) {
      return { success: false, error: 'You can only edit your own properties' };
    }

    this.properties[index] = { ...property, ...updates, lastModified: new Date().toISOString() };
    this.saveProperties();

    return { success: true, property: this.properties[index] };
  }

  /**
   * Delete property
   */
  deleteProperty(propertyId) {
    if (!authManager.isAuthenticated()) {
      return { success: false, error: 'Must be logged in' };
    }

    const property = this.properties.find(p => p.id === propertyId);
    if (!property) {
      return { success: false, error: 'Property not found' };
    }

    if (property.createdBy !== authManager.getCurrentUser().id) {
      return { success: false, error: 'You can only delete your own properties' };
    }

    this.properties = this.properties.filter(p => p.id !== propertyId);
    this.saveProperties();

    return { success: true };
  }

  /**
   * Get user's properties
   */
  getUserProperties(userId) {
    return this.properties.filter(p => p.createdBy === userId);
  }

  /**
   * Get all properties
   */
  getAllProperties() {
    return this.properties;
  }

  /**
   * Get property by ID
   */
  getPropertyById(id) {
    return this.properties.find(p => p.id === id);
  }

  /**
   * Update view count
   */
  incrementViews(propertyId) {
    const index = this.properties.findIndex(p => p.id === propertyId);
    if (index !== -1) {
      this.properties[index].views = (this.properties[index].views || 0) + 1;
      this.saveProperties();
    }
  }

  /**
   * Add review to property
   */
  addReview(propertyId, review) {
    if (!authManager.isAuthenticated()) {
      return { success: false, error: 'Must be logged in' };
    }

    const property = this.getPropertyById(propertyId);
    if (!property) {
      return { success: false, error: 'Property not found' };
    }

    if (!property.reviews) {
      property.reviews = [];
    }

    const newReview = {
      id: Date.now(),
      userId: authManager.getCurrentUser().id,
      userName: authManager.getCurrentUser().name,
      avatar: authManager.getCurrentUser().avatar,
      rating: review.rating,
      comment: review.comment,
      date: new Date().toISOString().split('T')[0]
    };

    property.reviews.push(newReview);
    this.saveProperties();

    return { success: true, review: newReview };
  }

  /**
   * Get reviews for property
   */
  getReviews(propertyId) {
    const property = this.getPropertyById(propertyId);
    return property?.reviews || [];
  }

  /**
   * Batch update properties (for admin)
   */
  featureProperty(propertyId, isFeatured) {
    const index = this.properties.findIndex(p => p.id === propertyId);
    if (index !== -1) {
      this.properties[index].featured = isFeatured;
      this.saveProperties();
    }
  }
}

// Initialize with mock data (will be enhanced with initial properties from property.js)
export const propertyManager = new PropertyManager([]);
