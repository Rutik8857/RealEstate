// ========================================
// DASHBOARD.JS - User Dashboard
// ========================================
// Displays user profile, saved properties, and added properties

import { authManager } from './auth.js';
import { formatPrice, formatDate } from './utils.js';

class Dashboard {
  constructor() {
    this.currentUser = authManager.getCurrentUser();
  }

  /**
   * Get user profile data
   */
  getUserProfile() {
    this.currentUser = authManager.getCurrentUser();
    if (!this.currentUser) {
      return null;
    }

    return {
      id: this.currentUser.id,
      name: this.currentUser.name,
      email: this.currentUser.email,
      avatar: this.currentUser.avatar,
      joinDate: this.currentUser.joinDate,
      savedCount: (this.currentUser.savedProperties || []).length,
      addedCount: (this.currentUser.addedProperties || []).length,
      reviewCount: (this.currentUser.reviews || []).length
    };
  }

  /**
   * Generate dashboard HTML
   */
  renderDashboard(propertyStore) {
    this.currentUser = authManager.getCurrentUser();
    
    if (!this.currentUser) {
      return '<p>Please login to view dashboard</p>';
    }

    const profile = this.getUserProfile();
    const savedProperties = propertyStore.getWishlistProperties();
    const addedProperties = this.getAddedProperties(propertyStore);

    return `
      <div class="dashboard-container">
        <!-- Profile Card -->
        <section class="dashboard-section profile-section">
          <div class="profile-card">
            <div class="profile-avatar" style="font-size: 48px; margin-bottom: 15px;">${this.currentUser.avatar}</div>
            <h2>${this.currentUser.name}</h2>
            <p class="profile-email">${this.currentUser.email}</p>
            <p class="profile-date">Member since ${this.currentUser.joinDate}</p>
            
            <div class="profile-stats">
              <div class="stat">
                <span class="stat-number">${profile.savedCount}</span>
                <span class="stat-label">Saved</span>
              </div>
              <div class="stat">
                <span class="stat-number">${profile.addedCount}</span>
                <span class="stat-label">Added</span>
              </div>
              <div class="stat">
                <span class="stat-number">${profile.reviewCount}</span>
                <span class="stat-label">Reviews</span>
              </div>
            </div>

            <button class="btn-secondary" id="editProfileBtn" style="width: 100%; margin-top: 20px;">
              ✏️ Edit Profile
            </button>
            <button class="btn-secondary" id="logoutBtn" style="width: 100%; margin-top: 10px; color: var(--error); border-color: var(--error);">
              🚪 Logout
            </button>
          </div>
        </section>

        <!-- Saved Properties -->
        <section class="dashboard-section">
          <h3>💝 Saved Properties (${savedProperties.length})</h3>
          ${savedProperties.length === 0 
            ? '<p class="empty-state">No saved properties yet</p>'
            : `<div class="dashboard-properties-grid">
                 ${savedProperties.map(prop => this.renderPropertyCard(prop)).join('')}
               </div>`
          }
        </section>

        <!-- Added Properties -->
        <section class="dashboard-section">
          <h3>🏠 Your Properties (${addedProperties.length})</h3>
          ${addedProperties.length === 0 
            ? '<p class="empty-state">You haven\'t listed any properties yet</p>'
            : `<div class="dashboard-properties-grid">
                 ${addedProperties.map(prop => this.renderAddedPropertyCard(prop)).join('')}
               </div>`
          }
          <button class="btn-primary" id="addPropertyBtn" style="margin-top: 20px;">
            ➕ Add New Property
          </button>
        </section>
      </div>
    `;
  }

  /**
   * Render single property card for dashboard
   */
  renderPropertyCard(prop) {
    return `
      <div class="dashboard-property-card">
        <img src="${prop.image}" alt="${prop.title}">
        <div class="property-card-content">
          <h4>${prop.title}</h4>
          <p class="property-location">📍 ${prop.location}</p>
          <p class="property-price">${formatPrice(prop.price)}</p>
          <div class="property-quick-info">
            <span>🛏️ ${prop.beds}</span>
            <span>🚿 ${prop.baths}</span>
            <span>📐 ${prop.area}sqft</span>
          </div>
          <button class="property-card-btn" data-id="${prop.id}">View</button>
        </div>
      </div>
    `;
  }

  /**
   * Render added property card with edit/delete options
   */
  renderAddedPropertyCard(prop) {
    return `
      <div class="dashboard-property-card added-property">
        <img src="${prop.image}" alt="${prop.title}">
        <div class="property-status-badge">${prop.status || 'active'}</div>
        <div class="property-card-content">
          <h4>${prop.title}</h4>
          <p class="property-location">📍 ${prop.location}</p>
          <p class="property-price">${formatPrice(prop.price)}</p>
          <div class="property-quick-info">
            <span>👁️ ${prop.views || 0}</span>
            <span>⭐ ${(prop.rating || 0).toFixed(1)}</span>
            <span>${prop.reviews?.length || 0} reviews</span>
          </div>
          <div class="property-actions">
            <button class="btn-small" id="edit-${prop.id}" data-id="${prop.id}">Edit</button>
            <button class="btn-small btn-danger" id="delete-${prop.id}" data-id="${prop.id}">Delete</button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Get properties added by user
   */
  getAddedProperties(propertyStore) {
    const user = authManager.getCurrentUser();
    if (!user || !user.addedProperties) return [];

    return user.addedProperties
      .map(propId => propertyStore.getPropertyById(propId))
      .filter(p => p);
  }

  /**
   * Render edit profile form
   */
  renderEditProfileForm() {
    const user = this.currentUser;

    return `
      <div class="modal-content edit-profile-modal">
        <button type="button" class="modal-close" aria-label="Close">&times;</button>
        <h2>Edit Profile</h2>
        <form id="editProfileForm" class="profile-form">
          <div class="form-group">
            <label for="profileName">Name</label>
            <input type="text" id="profileName" value="${user.name}" required>
          </div>
          
          <div class="form-group">
            <label for="profileEmail">Email</label>
            <input type="email" id="profileEmail" value="${user.email}" disabled style="background: #f0f0f0; cursor: not-allowed;">
          </div>

          <div class="form-group">
            <label for="profileBio">Bio (Optional)</label>
            <textarea id="profileBio" placeholder="Tell us about yourself" rows="3">${user.bio || ''}</textarea>
          </div>

          <button type="submit" class="btn-primary" style="width: 100%;">Save Changes</button>
        </form>
      </div>
    `;
  }

  /**
   * Render add property form
   */
  renderAddPropertyForm() {
    return `
      <div class="modal-content add-property-modal">
        <button type="button" class="modal-close" aria-label="Close">&times;</button>
        <h2>List a New Property</h2>
        <form id="addPropertyForm" class="property-form">
          <div class="form-row">
            <div class="form-group">
              <label for="propTitle">Title *</label>
              <input type="text" id="propTitle" placeholder="Property name" required>
            </div>
            <div class="form-group">
              <label for="propCategory">Category *</label>
              <select id="propCategory" required>
                <option>House</option>
                <option>Apartment</option>
                <option>Villa</option>
                <option>Townhouse</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="propPrice">Price ($) *</label>
              <input type="number" id="propPrice" placeholder="500000" required>
            </div>
            <div class="form-group">
              <label for="propLocation">Location *</label>
              <input type="text" id="propLocation" placeholder="City, State" required>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="propBeds">Bedrooms *</label>
              <input type="number" id="propBeds" placeholder="3" required min="0">
            </div>
            <div class="form-group">
              <label for="propBaths">Bathrooms *</label>
              <input type="number" id="propBaths" placeholder="2" required min="0">
            </div>
            <div class="form-group">
              <label for="propArea">Area (sqft) *</label>
              <input type="number" id="propArea" placeholder="3000" required min="0">
            </div>
          </div>

          <div class="form-group">
            <label for="propParking">Parking Spots</label>
            <input type="number" id="propParking" placeholder="2" min="0">
          </div>

          <div class="form-group">
            <label for="propDescription">Description *</label>
            <textarea id="propDescription" placeholder="Describe the property..." rows="4" required></textarea>
          </div>

          <div class="form-group">
            <label for="propImage">Image URL</label>
            <input type="url" id="propImage" placeholder="https://example.com/image.jpg">
          </div>

          <button type="submit" class="btn-primary" style="width: 100%;">List Property</button>
        </form>
      </div>
    `;
  }
}

export const dashboard = new Dashboard();
