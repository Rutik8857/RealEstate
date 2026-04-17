// ========================================
// UI.JS - UI Interactions & Components
// ========================================

import { debounce, formatPrice, getFromStorage, saveToStorage, createElement } from './utils.js';
import { propertyStore } from './property.js';
import { searchEngine } from './search.js';

// DOM Elements
const elements = {
  header: document.getElementById('header'),
  navbar: document.getElementById('navbar'),
  menuToggle: document.getElementById('menuToggle'),
  themeToggle: document.getElementById('themeToggle'),
  wishlistBtn: document.getElementById('wishlistBtn'),
  wishlistCount: document.getElementById('wishlistCount'),
  
  searchInput: document.getElementById('searchInput'),
  searchSuggestions: document.getElementById('searchSuggestions'),
  keyboardHint: document.getElementById('keyboardHint'),
  searchBtn: document.getElementById('searchBtn'),
  categoryFilter: document.getElementById('categoryFilter'),
  priceFilter: document.getElementById('priceFilter'),
  sortBy: document.getElementById('sortBy'),
  resetFiltersBtn: document.getElementById('resetFilters'),
  compareBtn: document.getElementById('compareBtn'),
  exportBtn: document.getElementById('exportBtn'),
  filterBadge: document.getElementById('filterBadge'),
  
  propertiesGrid: document.getElementById('propertiesGrid'),
  loadingState: document.getElementById('loadingState'),
  noResultsState: document.getElementById('noResultsState'),
  
  propertyModal: document.getElementById('propertyModal'),
  modalClose: document.getElementById('modalClose'),
  imageSlider: document.getElementById('imageSlider'),
  sliderPrev: document.getElementById('sliderPrev'),
  sliderNext: document.getElementById('sliderNext'),
  sliderDots: document.getElementById('sliderDots'),
  modalWishlistBtn: document.getElementById('modalWishlistBtn'),
  contactAgentBtn: document.getElementById('contactAgentBtn'),
  scheduleViewBtn: document.getElementById('scheduleViewBtn'),
  
  comparisonModal: document.getElementById('comparisonModal'),
  comparisonModalClose: document.getElementById('comparisonModalClose'),
  comparisonContainer: document.getElementById('comparisonContainer'),
  comparisonEmpty: document.getElementById('comparisonEmpty'),
  clearComparison: document.getElementById('clearComparison'),
  
  shortcutsModal: document.getElementById('shortcutsModal'),
  shortcutsModalClose: document.getElementById('shortcutsModalClose'),
  
  wishlistModal: document.getElementById('wishlistModal'),
  wishlistModalClose: document.getElementById('wishlistModalClose'),
  wishlistContainer: document.getElementById('wishlistContainer'),
  
  toastContainer: document.getElementById('toastContainer'),
  contactForm: document.getElementById('contactForm')
};

// State
let currentPropertyId = null;
let sliderIndex = 0;
let sliderImages = [];

// ===== THEME MANAGEMENT =====
export const initTheme = () => {
  const savedTheme = getFromStorage('theme');
  if (savedTheme === true) {
    document.body.classList.add('dark-mode');
    updateThemeIcon();
  }
};

const updateThemeIcon = () => {
  const isDark = document.body.classList.contains('dark-mode');
  if (elements.themeToggle) {
    const icon = elements.themeToggle.querySelector('.icon');
    if (icon) {
      icon.textContent = isDark ? '☀️' : '🌙';
    } else {
      elements.themeToggle.textContent = isDark ? '☀️' : '🌙';
    }
  }
};

export const toggleTheme = () => {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  saveToStorage('theme', isDark);
  updateThemeIcon();
  showToast(isDark ? 'Dark mode enabled' : 'Light mode enabled', 'success');
};

const updateKeyboardHint = () => {
  if (elements.keyboardHint && elements.searchInput) {
    const hasValue = elements.searchInput.value.length > 0;
    elements.keyboardHint.style.opacity = hasValue ? '0' : '1';
    elements.keyboardHint.style.visibility = hasValue ? 'hidden' : 'visible';
  }
};

// ===== NAVIGATION =====
export const initNavigation = () => {
  // Menu toggle
  elements.menuToggle.addEventListener('click', () => {
    elements.navbar.classList.toggle('active');
    elements.menuToggle.classList.toggle('active');
  });

  // Close menu on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      elements.navbar.classList.remove('active');
      elements.menuToggle.classList.remove('active');
    });
  });

  // Close menu on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 100 && elements.navbar.classList.contains('active')) {
      elements.navbar.classList.remove('active');
      elements.menuToggle.classList.remove('active');
    }
  });
};

// ===== SEARCH & FILTERS =====
export const initSearchAndFilters = () => {
  // Debounced search
  elements.searchInput.addEventListener('input', debounce((e) => {
    propertyStore.updateFilters({ search: e.target.value });
    renderProperties();
    updateFilterBadge();
  }, 300));

  // Hide keyboard hint when typing
  elements.searchInput.addEventListener('input', () => {
    updateKeyboardHint();
  });

  // Search button click
  if (elements.searchBtn) {
    elements.searchBtn.addEventListener('click', () => {
      propertyStore.updateFilters({ search: elements.searchInput.value });
      renderProperties();
      updateFilterBadge();
      elements.searchSuggestions.classList.remove('active');
    });
  }

  // Enter key support for search
  elements.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      elements.searchBtn?.click();
    }
  });

  // Category filter
  elements.categoryFilter.addEventListener('change', (e) => {
    propertyStore.updateFilters({ category: e.target.value });
    renderProperties();
    updateFilterBadge();
  });

  // Price filter
  elements.priceFilter.addEventListener('change', (e) => {
    propertyStore.updateFilters({ price: e.target.value });
    renderProperties();
    updateFilterBadge();
  });

  // Reset filters
  elements.resetFiltersBtn.addEventListener('click', () => {
    elements.searchInput.value = '';
    elements.categoryFilter.value = '';
    elements.priceFilter.value = '';
    propertyStore.resetFilters();
    renderProperties();
    updateFilterBadge();
    updateKeyboardHint();
    showToast('Filters reset', 'success');
  });
};

// ===== SORTING =====
export const initSorting = () => {
  if (elements.sortBy) {
    elements.sortBy.addEventListener('change', (e) => {
      searchEngine.updateFilters({ sortBy: e.target.value });
      // If using searchEngine for properties, you may need to pass the sorted list to render
      renderProperties();
      showToast(`Sorted by ${e.target.options[e.target.selectedIndex].text}`, 'success');
    });
  }
};

// ===== PROPERTY RENDERING =====
export const renderProperties = () => {
  const properties = propertyStore.getAllProperties();

  if (properties.length === 0) {
    elements.loadingState.style.display = 'none';
    elements.noResultsState.style.display = 'block';
    elements.propertiesGrid.innerHTML = '';
    return;
  }

  elements.loadingState.style.display = 'none';
  elements.noResultsState.style.display = 'none';

  elements.propertiesGrid.innerHTML = properties.map(property => createPropertyCard(property)).join('');

  // Add event listeners to cards
  document.querySelectorAll('.property-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.wishlist-icon') && !e.target.closest('.compare-property-btn')) {
        const propertyId = parseInt(card.getAttribute('data-id'));
        openPropertyModal(propertyId);
        addToRecentlyViewed(propertyId);
      }
    });

    const wishlistIcon = card.querySelector('.wishlist-icon');
    if (wishlistIcon) {
      wishlistIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWishlistIcon(wishlistIcon, parseInt(card.getAttribute('data-id')));
      });
    }
  });

  updateFilterBadge();
};

const createPropertyCard = (property) => {
  const isWishlisted = propertyStore.isInWishlist(property.id);
  const wishlistClass = isWishlisted ? 'active' : '';

  return `
    <div class="property-card" data-id="${property.id}">
      <div class="property-image">
        <img src="${property.image}" alt="${property.title}" loading="lazy">
        <button class="wishlist-icon ${wishlistClass}" aria-label="Add to wishlist">❤️</button>
      </div>
      <div class="property-info">
        <h3 class="property-title">${property.title}</h3>
        <p class="property-location">📍 ${property.location}</p>
        <div class="property-features">
          <div class="feature-item">
            <span class="feature-value">${property.beds}</span>
            <span>Beds</span>
          </div>
          <div class="feature-item">
            <span class="feature-value">${property.baths}</span>
            <span>Baths</span>
          </div>
          <div class="feature-item">
            <span class="feature-value">${property.area}</span>
            <span>sqft</span>
          </div>
        </div>
        <div class="property-footer">
          <span class="property-price">${formatPrice(property.price)}</span>
          <div style="display: flex; gap: 8px;">
            <button class="view-btn">View Details</button>
            <button class="compare-property-btn" data-id="${property.id}" title="Add to comparison" style="padding: 8px 12px; background: #f0f0f0; border: none; border-radius: 6px; cursor: pointer; font-size: 14px; transition: all 0.3s ease;">🔗</button>
          </div>
        </div>
      </div>
    </div>
  `;
};

const toggleWishlistIcon = (icon, propertyId) => {
  const isWishlisted = propertyStore.isInWishlist(propertyId);

  if (isWishlisted) {
    propertyStore.removeFromWishlist(propertyId);
    icon.classList.remove('active');
    showToast('Removed from wishlist', 'success');
  } else {
    propertyStore.addToWishlist(propertyId);
    icon.classList.add('active');
    showToast('Added to wishlist ❤️', 'success');
  }

  updateWishlistCount();
};

// ===== WISHLIST =====
export const initWishlist = () => {
  elements.wishlistBtn.addEventListener('click', openWishlistModal);
  elements.wishlistModalClose.addEventListener('click', closeWishlistModal);
  updateWishlistCount();
};

const updateWishlistCount = () => {
  const count = propertyStore.getWishlist().length;
  elements.wishlistCount.textContent = count;
  elements.wishlistCount.style.display = count > 0 ? 'flex' : 'none';
};

const openWishlistModal = () => {
  const wishlistProperties = propertyStore.getWishlistProperties();

  if (wishlistProperties.length === 0) {
    elements.wishlistContainer.innerHTML = `
      <div class="empty-wishlist">
        <p>Your wishlist is empty</p>
        <p style="font-size: 40px;">❤️</p>
      </div>
    `;
  } else {
    elements.wishlistContainer.innerHTML = wishlistProperties.map(prop => `
      <div class="wishlist-item">
        <img src="${prop.image}" alt="${prop.title}">
        <div class="wishlist-item-info">
          <h3>${prop.title}</h3>
          <p class="wishlist-item-price">${formatPrice(prop.price)}</p>
        </div>
        <button class="remove-wishlist-btn" data-id="${prop.id}">Remove</button>
      </div>
    `).join('');

    document.querySelectorAll('.remove-wishlist-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const propertyId = parseInt(e.target.getAttribute('data-id'));
        propertyStore.removeFromWishlist(propertyId);
        updateWishlistCount();
        openWishlistModal(); // Refresh modal
        renderProperties(); // Refresh main grid
        showToast('Removed from wishlist', 'success');
      });
    });
  }

  elements.wishlistModal.classList.add('active');
  document.body.classList.add('modal-open');
};

const closeWishlistModal = () => {
  elements.wishlistModal.classList.remove('active');
  document.body.classList.remove('modal-open');
};

// ===== PROPERTY MODAL =====
export const openPropertyModal = (propertyId) => {
  currentPropertyId = propertyId;
  const property = propertyStore.getPropertyById(propertyId);

  if (!property) return;

  sliderImages = property.images || [property.image];
  sliderIndex = 0;

  // Set modal content
  document.getElementById('modalTitle').textContent = property.title;
  document.getElementById('modalPrice').textContent = formatPrice(property.price);
  document.getElementById('modalLocation').textContent = property.location;
  document.getElementById('modalArea').textContent = property.area;
  document.getElementById('modalBeds').textContent = property.beds;
  document.getElementById('modalBaths').textContent = property.baths;
  document.getElementById('modalParking').textContent = property.parking;
  document.getElementById('modalDescription').textContent = property.description;

  // Render image slider
  renderImageSlider();

  // Update wishlist button
  const isWishlisted = propertyStore.isInWishlist(propertyId);
  elements.modalWishlistBtn.classList.toggle('active', isWishlisted);

  elements.propertyModal.classList.add('active');
  document.body.classList.add('modal-open');
};

const closePropertyModal = () => {
  elements.propertyModal.classList.remove('active');
  document.body.classList.remove('modal-open');
};

const renderImageSlider = () => {
  elements.imageSlider.innerHTML = sliderImages
    .map(img => `<img src="${img}" alt="Property" class="slider-image">`)
    .join('');

  elements.sliderDots.innerHTML = sliderImages
    .map((_, idx) => `<button class="dot ${idx === 0 ? 'active' : ''}" data-index="${idx}"></button>`)
    .join('');

  updateSliderPosition();

  // Dot event listeners
  document.querySelectorAll('.dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
      sliderIndex = parseInt(e.target.getAttribute('data-index'));
      updateSliderPosition();
    });
  });
};

const updateSliderPosition = () => {
  elements.imageSlider.style.transform = `translateX(-${sliderIndex * 100}%)`;

  document.querySelectorAll('.dot').forEach((dot, idx) => {
    dot.classList.toggle('active', idx === sliderIndex);
  });
};

const nextSlide = () => {
  sliderIndex = (sliderIndex + 1) % sliderImages.length;
  updateSliderPosition();
};

const prevSlide = () => {
  sliderIndex = (sliderIndex - 1 + sliderImages.length) % sliderImages.length;
  updateSliderPosition();
};

export const initPropertyModal = () => {
  elements.modalClose.addEventListener('click', closePropertyModal);
  elements.sliderNext.addEventListener('click', nextSlide);
  elements.sliderPrev.addEventListener('click', prevSlide);

  elements.modalWishlistBtn.addEventListener('click', () => {
    const isWishlisted = propertyStore.isInWishlist(currentPropertyId);

    if (isWishlisted) {
      propertyStore.removeFromWishlist(currentPropertyId);
      elements.modalWishlistBtn.classList.remove('active');
      showToast('Removed from wishlist', 'success');
    } else {
      propertyStore.addToWishlist(currentPropertyId);
      elements.modalWishlistBtn.classList.add('active');
      showToast('Added to wishlist ❤️', 'success');
    }

    updateWishlistCount();
    renderProperties();
  });

  elements.contactAgentBtn.addEventListener('click', () => {
    showToast('Agent will contact you soon!', 'success');
    closePropertyModal();
  });

  elements.scheduleViewBtn.addEventListener('click', () => {
    showToast('View scheduled successfully!', 'success');
    closePropertyModal();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!elements.propertyModal.classList.contains('active')) return;

    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'Escape') closePropertyModal();
  });
};

// ===== TOAST NOTIFICATIONS =====
export const showToast = (message, type = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' ? '✓' : '✕';
  toast.innerHTML = `
    <span class="icon">${icon}</span>
    <span>${message}</span>
    <button class="toast-close">×</button>
  `;

  elements.toastContainer.appendChild(toast);

  const closeBtn = toast.querySelector('.toast-close');
  const removeToast = () => toast.remove();

  closeBtn.addEventListener('click', removeToast);
  setTimeout(removeToast, 4000);
};

// ===== CONTACT FORM =====
export const initContactForm = () => {
  const form = elements.contactForm;
  if (!form) return;

  form.addEventListener('submit', handleContactFormSubmit);
  
  // Real-time validation on input
  const inputs = form.querySelectorAll('.form-input');
  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        validateField(input);
      }
    });
  });
};

/**
 * Validate individual form field
 */
const validateField = (field) => {
  const fieldName = field.name;
  const value = field.value.trim();
  const errorElement = document.getElementById(`${fieldName}Error`);

  if (!errorElement) return true;

  let isValid = true;
  let errorMessage = '';

  switch (fieldName) {
    case 'name':
      if (!value) {
        errorMessage = 'Name is required';
        isValid = false;
      } else if (value.length < 2) {
        errorMessage = 'Name must be at least 2 characters';
        isValid = false;
      } else if (!/^[a-zA-Z\s'-]+$/.test(value)) {
        errorMessage = 'Name contains invalid characters';
        isValid = false;
      }
      break;

    case 'email':
      if (!value) {
        errorMessage = 'Email is required';
        isValid = false;
      } else if (!validateEmail(value)) {
        errorMessage = 'Please enter a valid email address';
        isValid = false;
      }
      break;

    case 'phone':
      if (value && !/^[\d+\-\s()]+$/.test(value)) {
        errorMessage = 'Please enter a valid phone number';
        isValid = false;
      }
      break;

    case 'subject':
      if (!value) {
        errorMessage = 'Please select a subject';
        isValid = false;
      }
      break;

    case 'message':
      if (!value) {
        errorMessage = 'Message is required';
        isValid = false;
      } else if (value.length < 10) {
        errorMessage = 'Message must be at least 10 characters';
        isValid = false;
      }
      break;
  }

  if (!isValid) {
    field.classList.add('error');
    errorElement.textContent = errorMessage;
    errorElement.classList.add('show');
  } else {
    field.classList.remove('error');
    errorElement.textContent = '';
    errorElement.classList.remove('show');
  }

  return isValid;
};

/**
 * Handle contact form submission
 */
const handleContactFormSubmit = async (e) => {
  e.preventDefault();

  const form = elements.contactForm;
  const fields = form.querySelectorAll('.form-input[required]');
  const submitBtn = form.querySelector('.form-submit-btn');

  // Validate all fields
  let isFormValid = true;
  fields.forEach(field => {
    if (!validateField(field)) {
      isFormValid = false;
    }
  });

  if (!isFormValid) {
    showToast('Please fix the errors in the form', 'error');
    return;
  }

  // Disable submit button and show loading state
  submitBtn.disabled = true;
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Sending...';

  try {
    // Collect form data
    const formData = new FormData(form);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone') || 'Not provided',
      subject: formData.get('subject'),
      message: formData.get('message'),
      timestamp: new Date().toISOString()
    };

    // TODO: Replace with actual API endpoint
    // For now, simulate sending to backend
    await submitFormToBackend(data);

    // Reset form
    form.reset();
    submitBtn.textContent = 'Message Sent! ✓';
    showToast('Message sent successfully! We\'ll respond within 24 hours.', 'success');

    // Reset button after 3 seconds
    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }, 3000);

  } catch (error) {
    console.error('Form submission error:', error);
    showToast('Failed to send message. Please try again.', 'error');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
};

/**
 * Submit form data to backend
 * Replace with actual API call in production
 */
const submitFormToBackend = async (data) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate server response
      console.log('✓ Form data sent to server:', data);
      
      // In production, replace with:
      // const response = await fetch('/api/contact', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data)
      // });
      // if (!response.ok) throw new Error('Server error');
      
      resolve({ success: true, id: Date.now() });
    }, 1500);
  });
};

// ===== KEYBOARD & ACCESSIBILITY =====
export const initAccessibility = () => {
  // Close modal on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePropertyModal();
      closeWishlistModal();
    }
  });

  // Close modals on backdrop click
  elements.propertyModal.addEventListener('click', (e) => {
    if (e.target === elements.propertyModal) {
      closePropertyModal();
    }
  });

  elements.wishlistModal.addEventListener('click', (e) => {
    if (e.target === elements.wishlistModal) {
      closeWishlistModal();
    }
  });
};

// ===== INITIALIZE ALL UI =====
export const initializeUI = async () => {
  initTheme();
  
  // Bind event listener properly for dark mode
  const themeBtn = document.getElementById('themeToggle') || elements.themeToggle;
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }
  
  initNavigation();
  initSearchAndFilters();
  initPropertyModal();
  initWishlist();
  initAccessibility();
  
  // Pro Features
  initLiveSearch();
  initPropertyComparison();
  initExportFeature();
  initKeyboardShortcuts();
  initRecentlyViewed();
  
  // Load properties
  elements.loadingState.style.display = 'block';
  renderProperties();
  
  initContactForm();
};

// ===== PRO FEATURES =====

/**
 * Live Search Suggestions
 */
const initLiveSearch = () => {
  elements.searchInput.addEventListener('input', debounce((e) => {
    const query = e.target.value.toLowerCase();
    
    if (!query) {
      elements.searchSuggestions.classList.remove('active');
      return;
    }

    const allProperties = propertyStore.getAllProperties();
    const suggestions = allProperties
      .filter(p => p.title.toLowerCase().includes(query) || p.location.toLowerCase().includes(query))
      .slice(0, 8);

    if (suggestions.length === 0) {
      elements.searchSuggestions.classList.remove('active');
      return;
    }

    elements.searchSuggestions.innerHTML = suggestions
      .map(prop => `
        <div class="suggestion-item" data-id="${prop.id}">
          <span>📍 ${prop.title}</span>
          <span class="suggestion-price">${formatPrice(prop.price)}</span>
        </div>
      `).join('');

    elements.searchSuggestions.classList.add('active');

    // Add click handlers
    document.querySelectorAll('.suggestion-item').forEach(item => {
      item.addEventListener('click', () => {
        const propertyId = parseInt(item.getAttribute('data-id'));
        openPropertyModal(propertyId);
        addToRecentlyViewed(propertyId);
        elements.searchSuggestions.classList.remove('active');
        elements.searchInput.value = '';
        updateKeyboardHint();
      });
    });
  }, 200));

  // Close suggestions when clicking elsewhere
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
      elements.searchSuggestions.classList.remove('active');
    }
  });
};

/**
 * Property Comparison Feature
 */
let comparisonList = getFromStorage('comparison') || [];

const initPropertyComparison = () => {
  elements.compareBtn.addEventListener('click', openComparisonModal);
  elements.comparisonModalClose.addEventListener('click', closeComparisonModal);
  elements.clearComparison.addEventListener('click', () => {
    comparisonList = [];
    saveToStorage('comparison', comparisonList);
    renderComparisonModal();
  });

  // Add to comparison from property cards
  document.addEventListener('click', (e) => {
    if (e.target.closest('.compare-property-btn')) {
      const propertyId = parseInt(e.target.closest('.compare-property-btn').getAttribute('data-id'));
      addToComparison(propertyId);
    }
  });

  elements.comparisonModal.addEventListener('click', (e) => {
    if (e.target === elements.comparisonModal) {
      closeComparisonModal();
    }
  });
};

const addToComparison = (propertyId) => {
  if (comparisonList.includes(propertyId)) {
    comparisonList = comparisonList.filter(id => id !== propertyId);
    showToast('Removed from comparison', 'success');
  } else {
    if (comparisonList.length >= 3) {
      showToast('Maximum 3 properties can be compared', 'error');
      return;
    }
    comparisonList.push(propertyId);
    showToast('Added to comparison', 'success');
  }

  saveToStorage('comparison', comparisonList);
  updateComparisonBadge();
};

const updateComparisonBadge = () => {
  elements.compareBtn.textContent = comparisonList.length > 0 
    ? `🔗 Compare (${comparisonList.length})`
    : '🔗 Compare';
};

const openComparisonModal = () => {
  renderComparisonModal();
  elements.comparisonModal.classList.add('active');
  document.body.classList.add('modal-open');
};

const closeComparisonModal = () => {
  elements.comparisonModal.classList.remove('active');
  document.body.classList.remove('modal-open');
};

const renderComparisonModal = () => {
  if (comparisonList.length === 0) {
    elements.comparisonContainer.innerHTML = '';
    elements.comparisonEmpty.style.display = 'block';
    return;
  }

  elements.comparisonEmpty.style.display = 'none';

  const properties = comparisonList
    .map(id => propertyStore.getPropertyById(id))
    .filter(p => p);

  elements.comparisonContainer.innerHTML = properties
    .map(prop => `
      <div class="comparison-card">
        <div class="comparison-card-image">
          <img src="${prop.image}" alt="${prop.title}">
        </div>
        <button class="comparison-card-remove" data-id="${prop.id}">×</button>
        <div class="comparison-card-content">
          <div class="comparison-card-title">${prop.title}</div>
          <div class="comparison-card-item">
            <span class="comparison-label">Price</span>
            <span class="comparison-value">${formatPrice(prop.price)}</span>
          </div>
          <div class="comparison-card-item">
            <span class="comparison-label">Area</span>
            <span class="comparison-value">${prop.area} sqft</span>
          </div>
          <div class="comparison-card-item">
            <span class="comparison-label">Beds</span>
            <span class="comparison-value">${prop.beds}</span>
          </div>
          <div class="comparison-card-item">
            <span class="comparison-label">Baths</span>
            <span class="comparison-value">${prop.baths}</span>
          </div>
          <div class="comparison-card-item">
            <span class="comparison-label">Parking</span>
            <span class="comparison-value">${prop.parking}</span>
          </div>
        </div>
      </div>
    `).join('');

  // Add remove handlers
  document.querySelectorAll('.comparison-card-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const propertyId = parseInt(btn.getAttribute('data-id'));
      comparisonList = comparisonList.filter(id => id !== propertyId);
      saveToStorage('comparison', comparisonList);
      updateComparisonBadge();
      renderComparisonModal();
    });
  });
};

/**
 * Export Properties as CSV
 */
const initExportFeature = () => {
  elements.exportBtn.addEventListener('click', exportPropertiesToCSV);
};

const exportPropertiesToCSV = () => {
  const properties = propertyStore.getAllProperties();

  if (properties.length === 0) {
    showToast('No properties to export', 'error');
    return;
  }

  // Create CSV header
  const headers = ['Title', 'Location', 'Price', 'Beds', 'Baths', 'Area', 'Category', 'Type'];
  
  // Create CSV rows
  const rows = properties.map(prop => [
    prop.title,
    prop.location,
    prop.price,
    prop.beds,
    prop.baths,
    prop.area,
    prop.category,
    prop.type
  ]);

  // Format CSV string
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `properties-export-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);

  showToast(`Exported ${properties.length} properties`, 'success');
};

/**
 * Keyboard Shortcuts
 */
const initKeyboardShortcuts = () => {
  const shortcutsModalClose = elements.shortcutsModalClose;

  document.addEventListener('keydown', (e) => {
    // Prevent keyboard shortcuts when user is typing in input/textarea fields
    const activeElement = document.activeElement;
    if (activeElement.tagName === 'INPUT' || 
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.contentEditable === 'true') {
      return;
    }

    // "/" - Focus search
    if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      elements.searchInput.focus();
    }

    // "c" - Toggle comparison
    if (e.key === 'c' && !e.ctrlKey && !e.metaKey) {
      openComparisonModal();
    }

    // "w" - Toggle wishlist
    if (e.key === 'w' && !e.ctrlKey && !e.metaKey) {
      openWishlistModal();
    }

    // "e" - Export
    if (e.key === 'e' && !e.ctrlKey && !e.metaKey) {
      exportPropertiesToCSV();
    }

    // "r" - Reset filters
    if (e.key === 'r' && !e.ctrlKey && !e.metaKey) {
      elements.searchInput.value = '';
      elements.categoryFilter.value = '';
      elements.priceFilter.value = '';
      propertyStore.resetFilters();
      renderProperties();
      updateKeyboardHint();
      showToast('Filters reset', 'success');
    }

    // "d" - Dark mode
    if (e.key === 'd' && !e.ctrlKey && !e.metaKey) {
      toggleTheme();
    }

    // "?" - Show shortcuts
    if (e.key === '?') {
      elements.shortcutsModal.classList.add('active');
      document.body.classList.add('modal-open');
    }
  });

  if (shortcutsModalClose) {
    shortcutsModalClose.addEventListener('click', () => {
      elements.shortcutsModal.classList.remove('active');
      document.body.classList.remove('modal-open');
    });

    elements.shortcutsModal.addEventListener('click', (e) => {
      if (e.target === elements.shortcutsModal) {
        elements.shortcutsModal.classList.remove('active');
        document.body.classList.remove('modal-open');
      }
    });
  }
};

/**
 * Recently Viewed Properties
 */
let recentlyViewed = getFromStorage('recentlyViewed') || [];

const initRecentlyViewed = () => {
  renderRecentlyViewed();
};

const addToRecentlyViewed = (propertyId) => {
  // Remove if already in list
  recentlyViewed = recentlyViewed.filter(id => id !== propertyId);
  
  // Add to beginning
  recentlyViewed.unshift(propertyId);
  
  // Keep only last 10
  recentlyViewed = recentlyViewed.slice(0, 10);
  
  saveToStorage('recentlyViewed', recentlyViewed);
  renderRecentlyViewed();
};

const renderRecentlyViewed = () => {
  if (recentlyViewed.length === 0) return;

  // Find recently viewed section or create one
  let section = document.querySelector('.recently-viewed-section');
  if (!section) {
    section = document.createElement('div');
    section.className = 'recently-viewed-section';
    const propertiesSection = document.getElementById('properties');
    if (propertiesSection) {
      propertiesSection.insertBefore(section, propertiesSection.firstChild);
    }
  }

  const properties = recentlyViewed
    .map(id => propertyStore.getPropertyById(id))
    .filter(p => p);

  if (properties.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.innerHTML = `
    <div class="recently-viewed-title">🕐 Recently Viewed</div>
    <div class="recently-viewed-list">
      ${properties.map(prop => `
        <button class="recently-viewed-item" data-id="${prop.id}">
          ${prop.title}
        </button>
      `).join('')}
    </div>
  `;

  // Add click handlers
  section.querySelectorAll('.recently-viewed-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const propertyId = parseInt(btn.getAttribute('data-id'));
      openPropertyModal(propertyId);
    });
  });
};

/**
 * Update filter badge
 */
export const updateFilterBadge = () => {
  if (elements.categoryFilter.value || elements.priceFilter.value || elements.searchInput.value) {
    elements.filterBadge.textContent = 'Active';
    elements.filterBadge.classList.add('active');
  } else {
    elements.filterBadge.classList.remove('active');
  }
};
