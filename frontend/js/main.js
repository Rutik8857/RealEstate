// ========================================
// MAIN.JS - Application Entry Point
// ========================================
// Production-ready application bootstrap

import { initializePropertyStore, propertyStore } from './modules/property.js';
import { propertyManager } from './modules/property-manager.js';
import { initializeUI, initSorting } from './modules/ui.js';
import { initAuthenticationUI } from './modules/auth-integration.js';

/**
 * Initialize the entire application
 */
const initializeApp = async () => {
  try {
    console.log('🚀 Initializing Realvine - Professional Real Estate Platform...');

    // Initialize property store with data
    await initializePropertyStore();
    console.log('✓ Property store initialized');

    // Initialize property manager
    const allProps = propertyStore.getAllProperties();
    propertyManager.properties = allProps;
    propertyManager.saveProperties();
    console.log(`✓ Property manager loaded with ${allProps.length} properties`);

    // Initialize UI components
    await initializeUI();
    console.log('✓ UI components initialized');

    // Initialize authentication UI
    initAuthenticationUI();
    console.log('✓ Authentication system initialized');

    // Initialize sorting
    initSorting();
    console.log('✓ Sorting feature initialized');

    console.log('✅ Realvine platform ready! 🏠');
  } catch (error) {
    console.error('❌ Error initializing application:', error);
  }
};

// Start app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// Handle errors gracefully
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
});
