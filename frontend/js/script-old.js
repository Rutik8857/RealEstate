'use strict';



/**
 * add event on element
 */

const addEventOnElement = function (element, type, listener) {
  if (element.length > 1) {
    for (let i = 0; i < element.length; i++) {
      element[i].addEventListener(type, listener);
    }
  } else {
    element.addEventListener(type, listener);
  }
}



/**
 * navbar toggle
 */

const navbar = document.querySelector("[data-navbar]");
const navLinks = document.querySelectorAll("[data-nav-link]");
const navToggler = document.querySelector("[data-nav-toggler]");

const toggleNav = function () {
  navbar.classList.toggle("active");
  this.classList.toggle("active");
}

addEventOnElement(navToggler, "click", toggleNav);


const closeNav = function () {
  navbar.classList.remove("active");
  navToggler.classList.remove("active");
}

addEventOnElement(navLinks, "click", closeNav);



/**
 * add active class on header & back to top button
 */

const header = document.querySelector("[data-header]");
const backTopBtn = document.querySelector("[data-back-top-btn]");

window.addEventListener("scroll", function () {
  if (window.scrollY >= 50) {
    header.classList.add("active");
    backTopBtn.classList.add("active");
  } else {
    header.classList.remove("active");
    backTopBtn.classList.remove("active");
  }
});



/**
 * hero tab button
 */

const tabBtns = document.querySelectorAll("[data-tab-btn]");

let lastClickedTabBtn = tabBtns[0];

const changeTab = function () {
  lastClickedTabBtn.classList.remove("active");
  this.classList.add("active");
  lastClickedTabBtn = this;
}

addEventOnElement(tabBtns, "click", changeTab);

/**
 * Property Search
 */

const searchInput = document.getElementById('search');
const propertyList = document.querySelector('.property-list');

/**
 * Fetch Properties from Backend
 */
const fetchProperties = async (query = '') => {
  try {
    propertyList.innerHTML = '<p style="text-align:center;">Loading...</p>';
    
    const url = query 
      ? `http://localhost:3000/properties?q=${encodeURIComponent(query)}`
      : 'http://localhost:3000/properties';
      
    const response = await fetch(url);
    
    if (!response.ok) throw new Error('Failed to fetch data');
    
    const result = await response.json();

    // FIXED
    const propertiesArray = result;

    renderProperties(propertiesArray);
  } catch (error) {
    propertyList.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
  }
};

/**
 * Dynamically Render Property Cards
 */
const renderProperties = (properties) => {
  // Safety check to prevent .map is not a function error
  if (!Array.isArray(properties)) {
    propertyList.innerHTML = '<p style="text-align: center; grid-column: 1 / -1;">Invalid data format received from server.</p>';
    return;
  }

  if (properties.length === 0) {
    propertyList.innerHTML = '<p style="text-align: center; grid-column: 1 / -1;">No properties found matching your search.</p>';
    return;
  }

  propertyList.innerHTML = properties.map(prop => `
    <li>
      <div class="property-card" data-id="${prop.id}">
        <figure class="card-banner img-holder" style="--width: 800; --height: 533;">
          <img src="${prop.image || './assets/images/property-1.jpg'}" width="800" height="533" loading="lazy"
            alt="${prop.description || prop.title}" class="img-cover">
        </figure>
        <button class="card-action-btn" aria-label="add to favourite">
          <ion-icon name="heart" aria-hidden="true"></ion-icon>
        </button>
        <div class="card-content">
          <h3 class="h3"><a href="#" class="card-title">${prop.title}</a></h3>
          <p class="card-text location">${prop.location}</p>
          <ul class="card-list">
            <li class="card-item"><div class="item-icon"><ion-icon name="cube-outline"></ion-icon></div>
              <span class="item-text">${prop.area}sqf</span></li>
            <li class="card-item"><div class="item-icon"><ion-icon name="bed-outline"></ion-icon></div>
              <span class="item-text">${prop.beds} Beds</span></li>
            <li class="card-item"><div class="item-icon"><ion-icon name="man-outline"></ion-icon></div>
              <span class="item-text">${prop.baths} Baths</span></li>
          </ul>
          <div class="card-meta">
            <div>
              <span class="meta-title">Price</span>
              <span class="meta-text">$${prop.price}</span>
            </div>
          </div>
        </div>
      </div>
    </li>
  `).join('');
};

// Initialize the initial fetch to load all static items
fetchProperties();

// Event listener for Live search API
searchInput.addEventListener('input', (e) => {
  fetchProperties(e.target.value);
});

