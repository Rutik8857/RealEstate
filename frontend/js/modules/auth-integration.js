// ========================================
// AUTH-INTEGRATION.JS - Authentication UI Handlers
// ========================================

import { authManager } from './auth.js';
import { dashboard } from './dashboard.js';
import { propertyManager } from './property-manager.js';
import { propertyStore } from './property.js';
import { showToast, renderProperties } from './ui.js';

/**
 * Initialize authentication UI handlers
 */
export const initAuthenticationUI = () => {
  const loginBtn = document.getElementById('loginBtn');
  const dashboardBtn = document.getElementById('dashboardBtn');
  
  const loginModal = document.getElementById('loginModal');
  const registerModal = document.getElementById('registerModal');
  const loginModalClose = document.getElementById('loginModalClose');
  const registerModalClose = document.getElementById('registerModalClose');
  const switchToRegister = document.getElementById('switchToRegister');
  const switchToLogin = document.getElementById('switchToLogin');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  // Check if already logged in
  if (authManager.isAuthenticated()) {
    updateAuthUI();
  }

  // Login button click
  if (loginBtn) {
    loginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (authManager.isAuthenticated()) {
        showDashboard();
      } else {
        loginModal?.classList.add('active');
        document.body.classList.add('modal-open');
      }
    });
  }

  // Dashboard button click
  if (dashboardBtn) {
    dashboardBtn.addEventListener('click', showDashboard);
  }

  // Modal close buttons
  if (loginModalClose) {
    loginModalClose.addEventListener('click', () => {
      if (loginModal) {
        loginModal.classList.remove('active');
        document.body.classList.remove('modal-open');
        // Reset step panels when closed
        const step1 = document.getElementById('loginStep1');
        const step2 = document.getElementById('loginStep2');
        if (step1 && step2) {
          step1.style.display = 'block';
          step2.style.display = 'none';
        }
        if (loginForm) loginForm.reset();
      }
    });
  }

  if (registerModalClose) {
    registerModalClose.addEventListener('click', () => {
      if (registerModal) {
        registerModal.classList.remove('active');
        document.body.classList.remove('modal-open');
      }
    });
  }

  // Switch between login and register
  if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
      e.preventDefault();
      loginModal.classList.remove('active');
      registerModal.classList.add('active');
    });
  }

  if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
      e.preventDefault();
      registerModal.classList.remove('active');
      loginModal.classList.add('active');
    });
  }

  // Multi-step Login Logic
  const nextStepBtn = document.getElementById('nextStepBtn');
  const loginStep1 = document.getElementById('loginStep1');
  const loginStep2 = document.getElementById('loginStep2');
  const loginEmail = document.getElementById('loginEmail');
  const backToStep1Btn = document.getElementById('backToStep1Btn');

  if (nextStepBtn && loginStep1 && loginStep2) {
    nextStepBtn.addEventListener('click', () => {
      // Basic validation bonus: Check if email is valid before proceeding
      if (loginEmail && loginEmail.value.includes('@') && loginEmail.value.includes('.')) {
        loginStep1.style.display = 'none';
        loginStep2.style.display = 'block';
      } else {
        showToast('Please enter a valid email address first.', 'error');
      }
    });

    if (backToStep1Btn) {
      backToStep1Btn.addEventListener('click', () => {
        loginStep2.style.display = 'none';
        loginStep1.style.display = 'block';
      });
    }
  }

  // Login form submit
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;

      const result = authManager.login(email, password);

      if (result.success) {
        showToast(`Welcome back, ${result.user.name}!`, 'success');
        loginModal.classList.remove('active');
        document.body.classList.remove('modal-open');
        loginForm.reset();
        if (loginStep1 && loginStep2) {
          loginStep1.style.display = 'block';
          loginStep2.style.display = 'none';
        }
        updateAuthUI();
        showDashboard();
      } else {
        showToast(result.error, 'error');
      }
    });
  }

  // Register form submit
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('registerName').value;
      const email = document.getElementById('registerEmail').value;
      const password = document.getElementById('registerPassword').value;

      const result = authManager.register(email, password, name);

      if (result.success) {
        showToast('Account created successfully! Logging you in...', 'success');
        authManager.login(email, password);
        registerModal.classList.remove('active');
        document.body.classList.remove('modal-open');
        registerForm.reset();
        updateAuthUI();
        showDashboard();
      } else {
        showToast(result.error, 'error');
      }
    });
  }

  // Close modals on backdrop click
  if (loginModal) {
    loginModal.addEventListener('click', (e) => {
      if (e.target === loginModal || e.target.classList.contains('modal-overlay')) {
        loginModal.classList.remove('active');
        document.body.classList.remove('modal-open');
        const step1 = document.getElementById('loginStep1');
        const step2 = document.getElementById('loginStep2');
        if (step1 && step2) {
          step1.style.display = 'block';
          step2.style.display = 'none';
        }
        if (loginForm) loginForm.reset();
      }
    });
  }

  if (registerModal) {
    registerModal.addEventListener('click', (e) => {
      if (e.target === registerModal || e.target.classList.contains('modal-overlay')) {
        registerModal.classList.remove('active');
        document.body.classList.remove('modal-open');
      }
    });
  }
};

/**
 * Update auth UI based on login state  
 */
const updateAuthUI = () => {
  const loginBtn = document.getElementById('loginBtn');
  const dashboardBtn = document.getElementById('dashboardBtn');
  const user = authManager.getCurrentUser();

  if (user) {
    if (loginBtn) {
      loginBtn.textContent = `👤 ${user.name}`;
      loginBtn.title = 'Open dashboard';
    }

    if (dashboardBtn) {
      dashboardBtn.style.display = 'inline-block';
    }
  } else {
    if (loginBtn) {
      loginBtn.textContent = '🔓 Login';
      loginBtn.title = 'Login to Realvine';
    }

    if (dashboardBtn) {
      dashboardBtn.style.display = 'none';
    }
  }
};

/**
 * Show user dashboard
 */
const showDashboard = () => {
  const dashboardSection = document.getElementById('dashboardSection');
  const dashboardContent = document.getElementById('dashboardContent');

  if (!authManager.isAuthenticated()) {
    showToast('Please login first', 'error');
    return;
  }

  // Scroll to dashboard section
  dashboardSection.style.display = 'block';
  
  // Render dashboard
  const dashboardHTML = dashboard.renderDashboard(propertyStore);
  dashboardContent.innerHTML = dashboardHTML;

  // Add event listeners to dashboard buttons
  document.getElementById('editProfileBtn')?.addEventListener('click', showEditProfileForm);
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    authManager.logout();
    showToast('Logged out successfully', 'success');
    updateAuthUI();
    dashboardSection.style.display = 'none';
  });

  document.getElementById('addPropertyBtn')?.addEventListener('click', showAddPropertyForm);

  // Delete property handlers
  document.querySelectorAll('[id^="delete-"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const propertyId = parseInt(e.target.getAttribute('data-id'));
      if (confirm('Are you sure you want to delete this property?')) {
        const result = propertyManager.deleteProperty(propertyId);
        if (result.success) {
          showToast('Property deleted successfully', 'success');
          showDashboard(); // Refresh dashboard
          renderProperties(); // Refresh main grid
        } else {
          showToast(result.error, 'error');
        }
      }
    });
  });

  // Scroll to dashboard
  document.getElementById('dashboardSection').scrollIntoView({ behavior: 'smooth' });
};

/**
 * Show edit profile form
 */
const showEditProfileForm = () => {
  const modalHTML = dashboard.renderEditProfileForm();
  const modal = document.createElement('div');
  modal.className = 'modal active';
  modal.innerHTML = modalHTML;
  document.body.appendChild(modal);

  const closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.remove());
  }

  const form = modal.querySelector('#editProfileForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
  
      const name = document.getElementById('profileName').value;
      const result = authManager.updateProfile({ name });
  
      if (result.success) {
        showToast('Profile updated successfully', 'success');
        updateAuthUI();
        modal.remove();
        showDashboard(); // Refresh dashboard
      } else {
        showToast(result.error, 'error');
      }
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
};

/**
 * Show add property form
 */
const showAddPropertyForm = () => {
  const modalHTML = dashboard.renderAddPropertyForm();
  const modal = document.createElement('div');
  modal.className = 'modal active';
  modal.innerHTML = modalHTML;
  document.body.appendChild(modal);

  const closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.remove());
  }

  const form = modal.querySelector('#addPropertyForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
  
      const propertyData = {
        title: document.getElementById('propTitle').value,
        price: parseInt(document.getElementById('propPrice').value),
        location: document.getElementById('propLocation').value,
        beds: parseInt(document.getElementById('propBeds').value),
        baths: parseInt(document.getElementById('propBaths').value),
        area: parseInt(document.getElementById('propArea').value),
        parking: parseInt(document.getElementById('propParking').value) || 0,
        category: document.getElementById('propCategory').value.toLowerCase(),
        description: document.getElementById('propDescription').value,
        image: document.getElementById('propImage').value || 'https://via.placeholder.com/400x300?text=Property',
        images: [document.getElementById('propImage').value || 'https://via.placeholder.com/400x300?text=Property'],
        type: document.getElementById('propCategory').value
      };
  
      const result = propertyManager.addProperty(propertyData);
  
      if (result.success) {
        showToast('Property listed successfully!', 'success');
        modal.remove();
        showDashboard(); // Refresh dashboard
        renderProperties(); // Show in main grid
      } else {
        showToast(result.error, 'error');
      }
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
};

// Ensure UI is initialized automatically
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthenticationUI);
} else {
  initAuthenticationUI();
}
