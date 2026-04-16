// ========================================
// AUTH.JS - Authentication System
// ========================================
// Simulates frontend auth with localStorage
// Ready for backend integration

import { saveToStorage, getFromStorage, createElement } from './utils.js';

const AUTH_KEY = 'realvine_auth';
const USERS_KEY = 'realvine_users';

// Default demo users
const DEFAULT_USERS = [
  {
    id: 1,
    email: 'demo@realvine.com',
    password: 'demo123',
    name: 'John Doe',
    avatar: '👨‍💼',
    joinDate: '2024-01-15'
  }
];

class AuthManager {
  constructor() {
    this.currentUser = getFromStorage(AUTH_KEY);
    this.initializeUsers();
  }

  initializeUsers() {
    const users = getFromStorage(USERS_KEY);
    if (!users) {
      saveToStorage(USERS_KEY, DEFAULT_USERS);
    }
  }

  /**
   * Register new user
   */
  register(email, password, name) {
    const users = getFromStorage(USERS_KEY) || [];

    if (users.find(u => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }

    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    if (!name || name.length < 2) {
      return { success: false, error: 'Name is required' };
    }

    const newUser = {
      id: Date.now(),
      email,
      password, // In production, HASH this!
      name,
      avatar: '👤',
      joinDate: new Date().toISOString().split('T')[0],
      savedProperties: [],
      addedProperties: [],
      reviews: []
    };

    users.push(newUser);
    saveToStorage(USERS_KEY, users);

    return { success: true, user: newUser };
  }

  /**
   * Login user
   */
  login(email, password) {
    const users = getFromStorage(USERS_KEY) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    this.currentUser = user;
    saveToStorage(AUTH_KEY, user);

    return { success: true, user };
  }

  /**
   * Logout user
   */
  logout() {
    this.currentUser = null;
    saveToStorage(AUTH_KEY, null);
    return { success: true };
  }

  /**
   * Get current user
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Check if user is logged in
   */
  isAuthenticated() {
    return !!this.currentUser;
  }

  /**
   * Update user profile
   */
  updateProfile(updates) {
    if (!this.currentUser) {
      return { success: false, error: 'Not authenticated' };
    }

    const users = getFromStorage(USERS_KEY) || [];
    const userIndex = users.findIndex(u => u.id === this.currentUser.id);

    if (userIndex === -1) {
      return { success: false, error: 'User not found' };
    }

    const updatedUser = { ...users[userIndex], ...updates };
    users[userIndex] = updatedUser;

    this.currentUser = updatedUser;
    saveToStorage(AUTH_KEY, updatedUser);
    saveToStorage(USERS_KEY, users);

    return { success: true, user: updatedUser };
  }

  /**
   * Add saved property
   */
  addSavedProperty(propertyId) {
    if (!this.currentUser) {
      return { success: false, error: 'Please login to save properties' };
    }

    const saved = this.currentUser.savedProperties || [];
    if (!saved.includes(propertyId)) {
      saved.push(propertyId);
      this.updateProfile({ savedProperties: saved });
    }

    return { success: true };
  }

  /**
   * Remove saved property
   */
  removeSavedProperty(propertyId) {
    if (!this.currentUser) return { success: false };

    const saved = this.currentUser.savedProperties || [];
    const updated = saved.filter(id => id !== propertyId);
    this.updateProfile({ savedProperties: updated });

    return { success: true };
  }

  /**
   * Check if property is saved
   */
  isPropertySaved(propertyId) {
    if (!this.currentUser) return false;
    return (this.currentUser.savedProperties || []).includes(propertyId);
  }

  /**
   * Add property created by user
   */
  addProperty(property) {
    if (!this.currentUser) {
      return { success: false, error: 'Must be logged in' };
    }

    const addedProperties = this.currentUser.addedProperties || [];
    addedProperties.push(property.id);
    this.updateProfile({ addedProperties });

    return { success: true };
  }
}

export const authManager = new AuthManager();
