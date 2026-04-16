// ========================================
// PROPERTY.JS - Property Management
// ========================================

import { getFromStorage, saveToStorage, applyFilters, deepClone } from './utils.js';

// Sample property data (replace with API calls)
const MOCK_PROPERTIES = [
  {
    id: 1,
    title: "Luxury Waterfront Villa",
    price: 2500000,
    location: "Miami Beach, Florida",
    category: "villa",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600618528236-20e0cdc5b313?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600585048305-4fde492df975?w=800&h=600&fit=crop",
    ],
    area: 5500,
    beds: 5,
    baths: 4,
    parking: 3,
    description: "Stunning waterfront villa with private beach access, infinity pool, and modern smart home technology.",
    type: "villa"
  },
  {
    id: 2,
    title: "Modern Downtown Apartment",
    price: 850000,
    location: "Downtown Los Angeles, CA",
    category: "apartment",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600585048305-4fde492df975?w=800&h=600&fit=crop",
    ],
    area: 2200,
    beds: 2,
    baths: 2,
    parking: 2,
    description: "High-rise apartment with floor-to-ceiling windows, modern amenities, and city skyline views.",
    type: "apartment"
  },
  {
    id: 3,
    title: "Charming Victorian House",
    price: 1200000,
    location: "San Francisco, California",
    category: "house",
    image: "https://images.unsplash.com/photo-1575517111478-7f6afd0973db?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1575517111478-7f6afd0973db?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop",
    ],
    area: 3200,
    beds: 4,
    baths: 3,
    parking: 2,
    description: "Historic Victorian home with original hardwood floors, fireplace, and spacious backyard.",
    type: "house"
  },
  {
    id: 4,
    title: "Luxury Penthouse",
    price: 3500000,
    location: "New York City, NY",
    category: "apartment",
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1587432556828-106cbe87b91e?w=800&h=600&fit=crop",
    ],
    area: 4500,
    beds: 3,
    baths: 3,
    parking: 2,
    description: "Exclusive penthouse with Central Park views, private elevator, and premium finishes.",
    type: "apartment"
  },
  {
    id: 5,
    title: "Contemporary Beach House",
    price: 1800000,
    location: "Malibu, California",
    category: "house",
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop",
    ],
    area: 3800,
    beds: 4,
    baths: 3,
    parking: 2,
    description: "Modern beach house with ocean views, deck access to private beach, and open floor plan.",
    type: "house"
  },
  {
    id: 6,
    title: "Historic Estate Mansion",
    price: 4200000,
    location: "Martha's Vineyard, MA",
    category: "villa",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop",
    ],
    area: 6200,
    beds: 6,
    baths: 5,
    parking: 4,
    description: "Grand estate with period architecture, 2.5 acres of manicured grounds, and private beach access.",
    type: "villa"
  },
];

// Property Store
class PropertyStore {
  constructor() {
    this.properties = [...MOCK_PROPERTIES];
    this.allProperties = [...MOCK_PROPERTIES];
    this.filters = {
      search: '',
      category: '',
      price: ''
    };
    this.currentPage = 1;
    this.itemsPerPage = 6;
  }

  /**
   * Fetch properties from backend
   * In production, replace with actual API call
   */
  async fetchProperties() {
    try {
      // TODO: Replace with actual API endpoint
      // const response = await fetch('/api/properties');
      // return await response.json();
      
      return new Promise(resolve => {
        // Simulate API delay
        setTimeout(() => resolve(this.allProperties), 300);
      });
    } catch (error) {
      console.error('Error fetching properties:', error);
      throw error;
    }
  }

  /**
   * Get property by ID
   */
  getPropertyById(id) {
    return this.properties.find(p => p.id == id);
  }

  /**
   * Get all properties
   */
  getAllProperties() {
    return this.properties;
  }

  /**
   * Update filters
   */
  updateFilters(newFilters) {
    this.filters = { ...this.filters, ...newFilters };
    this.applyFilters();
  }

  /**
   * Apply all filters
   */
  applyFilters() {
    this.properties = applyFilters(this.allProperties, this.filters);
    this.currentPage = 1;
  }

  /**
   * Reset filters
   */
  resetFilters() {
    this.filters = { search: '', category: '', price: '' };
    this.properties = [...this.allProperties];
    this.currentPage = 1;
  }

  /**
   * Get paginated properties
   */
  getPaginatedProperties() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.properties.slice(start, end);
  }

  /**
   * Get total pages
   */
  getTotalPages() {
    return Math.ceil(this.properties.length / this.itemsPerPage);
  }

  /**
   * Get next page
   */
  nextPage() {
    if (this.currentPage < this.getTotalPages()) {
      this.currentPage++;
      return true;
    }
    return false;
  }

  /**
   * Get previous page
   */
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      return true;
    }
    return false;
  }

  /**
   * Add property to wishlist
   */
  addToWishlist(propertyId) {
    let wishlist = getFromStorage('wishlist') || [];
    if (!wishlist.includes(propertyId)) {
      wishlist.push(propertyId);
      saveToStorage('wishlist', wishlist);
      return true;
    }
    return false;
  }

  /**
   * Remove property from wishlist
   */
  removeFromWishlist(propertyId) {
    let wishlist = getFromStorage('wishlist') || [];
    wishlist = wishlist.filter(id => id !== propertyId);
    saveToStorage('wishlist', wishlist);
    return true;
  }

  /**
   * Get wishlist
   */
  getWishlist() {
    return getFromStorage('wishlist') || [];
  }

  /**
   * Check if property is in wishlist
   */
  isInWishlist(propertyId) {
    const wishlist = this.getWishlist();
    return wishlist.includes(propertyId);
  }

  /**
   * Get wishlist properties
   */
  getWishlistProperties() {
    const wishlist = this.getWishlist();
    return this.allProperties.filter(p => wishlist.includes(p.id));
  }

  /**
   * Get similar properties (same category, different ID)
   */
  getSimilarProperties(propertyId, limit = 3) {
    const property = this.getPropertyById(propertyId);
    if (!property) return [];

    return this.allProperties
      .filter(p => p.type === property.type && p.id !== propertyId)
      .slice(0, limit);
  }

  /**
   * Search properties
   */
  searchProperties(term) {
    return this.allProperties.filter(p =>
      p.title.toLowerCase().includes(term.toLowerCase()) ||
      p.location.toLowerCase().includes(term.toLowerCase()) ||
      p.description.toLowerCase().includes(term.toLowerCase())
    );
  }
}

// Export singleton instance
export const propertyStore = new PropertyStore();

/**
 * Initialize property store with data
 */
export const initializePropertyStore = async () => {
  try {
    const properties = await propertyStore.fetchProperties();
    propertyStore.allProperties = [...properties];
    propertyStore.properties = [...properties];
  } catch (error) {
    console.error('Failed to initialize property store:', error);
  }
};
