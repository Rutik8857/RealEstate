// ========================================
// UTILS.JS - Utility Functions & Helpers
// ========================================

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, delay = 300) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Throttle function to limit function calls
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit = 300) => {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * Format price to localized string
 * @param {number} price - Price to format
 * @returns {string} Formatted price
 */
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(price);
};

/**
 * Get data from localStorage
 * @param {string} key - Key to retrieve
 * @returns {any} Parsed data or null
 */
export const getFromStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Error reading from localStorage: ${key}`, error);
    return null;
  }
};

/**
 * Save data to localStorage
 * @param {string} key - Key to save
 * @param {any} data - Data to save
 */
export const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to localStorage: ${key}`, error);
  }
};

/**
 * Filter products based on search term
 * @param {Array} products - Products to filter
 * @param {string} searchTerm - Search term
 * @returns {Array} Filtered products
 */
export const filterBySearch = (products, searchTerm) => {
  if (!searchTerm) return products;
  
  const term = searchTerm.toLowerCase();
  return products.filter(product =>
    product.title?.toLowerCase().includes(term) ||
    product.location?.toLowerCase().includes(term) ||
    product.description?.toLowerCase().includes(term)
  );
};

/**
 * Filter products by category
 * @param {Array} products - Products to filter
 * @param {string} category - Category to filter by
 * @returns {Array} Filtered products
 */
export const filterByCategory = (products, category) => {
  if (!category) return products;
  return products.filter(p => p.type?.toLowerCase() === category.toLowerCase());
};

/**
 * Filter products by price range
 * @param {Array} products - Products to filter
 * @param {string} priceRange - Price range string (e.g., "0-500000")
 * @returns {Array} Filtered products
 */
export const filterByPrice = (products, priceRange) => {
  if (!priceRange) return products;
  
  const [min, max] = priceRange.split('-').map(Number);
  return products.filter(p => {
    const price = parseFloat(p.price) || 0;
    return price >= min && (max ? price <= max : true);
  });
};

/**
 * Combine multiple filters
 * @param {Array} products - Products to filter
 * @param {Object} filters - Filter object
 * @returns {Array} Filtered products
 */
export const applyFilters = (products, filters) => {
  let filtered = [...products];

  if (filters.search) {
    filtered = filterBySearch(filtered, filters.search);
  }

  if (filters.category) {
    filtered = filterByCategory(filtered, filters.category);
  }

  if (filters.price) {
    filtered = filterByPrice(filtered, filters.price);
  }

  return filtered;
};

/**
 * Calculate lazy load offset
 * @returns {number} Offset in pixels
 */
export const getLazyLoadOffset = () => {
  return window.innerHeight * 1.5;
};

/**
 * Check if element is in viewport
 * @param {HTMLElement} element - Element to check
 * @returns {boolean} True if visible
 */
export const isInViewport = (element) => {
  const rect = element.getBoundingClientRect();
  return (
    rect.top < window.innerHeight &&
    rect.bottom > 0 &&
    rect.left < window.innerWidth &&
    rect.right > 0
  );
};

/**
 * Lazy load images
 */
export const lazyLoadImages = () => {
  const images = document.querySelectorAll('img[data-src]');
  
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });

  images.forEach(img => imageObserver.observe(img));
};

/**
 * Deep clone object
 * @param {Object} object - Object to clone
 * @returns {Object} Cloned object
 */
export const deepClone = (object) => {
  return JSON.parse(JSON.stringify(object));
};

/**
 * Check if object is empty
 * @param {Object} object - Object to check
 * @returns {boolean} True if empty
 */
export const isEmpty = (object) => {
  return Object.keys(object).length === 0;
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Format date to readable string
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date
 */
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get unique items from array
 * @param {Array} array - Array to process
 * @param {string} key - Property key for comparison
 * @returns {Array} Unique items
 */
export const getUnique = (array, key) => {
  const seen = new Set();
  return array.filter(item => {
    const value = item[key];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
};

/**
 * Sort array by property
 * @param {Array} array - Array to sort
 * @param {string} key - Property key to sort by
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
export const sortBy = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1;
    } else {
      return a[key] < b[key] ? 1 : -1;
    }
  });
};

/**
 * Add event listener with delegated handler
 * @param {HTMLElement} parent - Parent element
 * @param {string} selector - Target selector
 * @param {string} event - Event type
 * @param {Function} callback - Callback function
 */
export const delegate = (parent, selector, event, callback) => {
  parent.addEventListener(event, (e) => {
    if (e.target.matches(selector)) {
      callback.call(e.target, e);
    }
  });
};

/**
 * Create element with attributes
 * @param {string} tag - HTML tag
 * @param {Object} attributes - Element attributes
 * @param {string} content - Element content (optional)
 * @returns {HTMLElement} Created element
 */
export const createElement = (tag, attributes = {}, content = '') => {
  const element = document.createElement(tag);
  
  Object.entries(attributes).forEach(([key, value]) => {
    if (key === 'class') {
      element.className = value;
    } else if (key === 'dataset') {
      Object.assign(element.dataset, value);
    } else {
      element.setAttribute(key, value);
    }
  });

  if (content) {
    element.innerHTML = content;
  }

  return element;
};

/**
 * Scroll to element smoothly
 * @param {HTMLElement} element - Element to scroll to
 * @param {number} offset - Pixel offset (optional)
 */
export const scrollToElement = (element, offset = 0) => {
  const top = element.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
};

/**
 * Generate unique ID
 * @returns {string} Unique ID
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
