// ========================================
// SEARCH.JS - Advanced Search & Sorting
// ========================================
// Smart search with sorting, filters, and suggestions

import { debounce } from './utils.js';

class SearchEngine {
  constructor() {
    this.filters = {
      search: '',
      category: '',
      price: '',
      sortBy: 'newest', // newest, pricelow, pricehigh, popular
      minPrice: 0,
      maxPrice: Infinity,
      beds: '',
      baths: '',
      amenities: []
    };
    
    this.searchHistory = JSON.parse(localStorage.getItem('search_history') || '[]');
  }

  /**
   * Update filters
   */
  updateFilters(newFilters) {
    this.filters = { ...this.filters, ...newFilters };
    return this.filters;
  }

  /**
   * Reset filters
   */
  resetFilters() {
    this.filters = {
      search: '',
      category: '',
      price: '',
      sortBy: 'newest',
      minPrice: 0,
      maxPrice: Infinity,
      beds: '',
      baths: '',
      amenities: []
    };
  }

  /**
   * Apply all filters and sorting
   */
  search(properties) {
    let results = [...properties];

    // Text search across multiple fields
    if (this.filters.search) {
      const query = this.filters.search.toLowerCase();
      results = results.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.location.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query)
      );

      // Add to search history
      this.addSearchHistory(this.filters.search);
    }

    // Category filter
    if (this.filters.category) {
      results = results.filter(p => p.category === this.filters.category);
    }

    // Price range filter (from select dropdown)
    if (this.filters.price) {
      const [min, max] = this.filters.price.split('-').map(Number);
      results = results.filter(p => p.price >= min && (max ? p.price <= max : true));
    }

    // Min price filter
    if (this.filters.minPrice > 0) {
      results = results.filter(p => p.price >= this.filters.minPrice);
    }

    // Max price filter
    if (this.filters.maxPrice !== Infinity) {
      results = results.filter(p => p.price <= this.filters.maxPrice);
    }

    // Beds filter
    if (this.filters.beds) {
      results = results.filter(p => p.beds >= parseInt(this.filters.beds));
    }

    // Baths filter
    if (this.filters.baths) {
      results = results.filter(p => p.baths >= parseInt(this.filters.baths));
    }

    // Amenities filter
    if (this.filters.amenities.length > 0) {
      results = results.filter(p => {
        const propertyAmenities = p.amenities || [];
        return this.filters.amenities.every(a => propertyAmenities.includes(a));
      });
    }

    // Sorting
    results = this.sortResults(results);

    return results;
  }

  /**
   * Sort results based on sortBy filter
   */
  sortResults(properties) {
    const sorted = [...properties];

    switch (this.filters.sortBy) {
      case 'pricehigh':
        return sorted.sort((a, b) => b.price - a.price);

      case 'pricelow':
        return sorted.sort((a, b) => a.price - b.price);

      case 'popular':
        return sorted.sort((a, b) => (b.views || 0) - (a.views || 0));

      case 'rating':
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));

      case 'areasmall':
        return sorted.sort((a, b) => a.area - b.area);

      case 'arealarge':
        return sorted.sort((a, b) => b.area - a.area);

      case 'newest':
      default:
        return sorted.sort((a, b) => 
          new Date(b.createdDate || Date.now()) - new Date(a.createdDate || Date.now())
        );
    }
  }

  /**
   * Add to search history (max 10)
   */
  addSearchHistory(query) {
    if (!query.trim()) return;

    this.searchHistory = this.searchHistory.filter(q => q !== query);
    this.searchHistory.unshift(query);
    this.searchHistory = this.searchHistory.slice(0, 10);

    localStorage.setItem('search_history', JSON.stringify(this.searchHistory));
  }

  /**
   * Get search history
   */
  getSearchHistory() {
    return this.searchHistory;
  }

  /**
   * Clear search history
   */
  clearSearchHistory() {
    this.searchHistory = [];
    localStorage.removeItem('search_history');
  }

  /**
   * Get search suggestions based on query
   */
  getSuggestions(query, properties) {
    if (!query.trim()) return [];

    const q = query.toLowerCase();
    const locationSuggestions = new Set();
    const titleSuggestions = new Set();

    properties.forEach(p => {
      if (p.location.toLowerCase().includes(q)) {
        locationSuggestions.add(p.location);
      }
      if (p.title.toLowerCase().includes(q)) {
        titleSuggestions.add(p.title);
      }
    });

    return [
      ...Array.from(locationSuggestions).slice(0, 3),
      ...Array.from(titleSuggestions).slice(0, 3)
    ].slice(0, 6);
  }

  /**
   * Get filter summary (e.g., "4 results found")
   */
  getFilterSummary(results) {
    const parts = [];

    if (this.filters.category) {
      parts.push(this.filters.category);
    }

    if (this.filters.price) {
      parts.push(this.filters.price);
    }

    if (this.filters.sortBy && this.filters.sortBy !== 'newest') {
      parts.push(`sorted by ${this.filters.sortBy}`);
    }

    return parts.length > 0 
      ? `${results.length} results for ${parts.join(', ')}`
      : `${results.length} properties found`;
  }
}

export const searchEngine = new SearchEngine();
