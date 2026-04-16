# 🔌 API INTEGRATION GUIDE

## Backend Setup for Realvine

This guide helps you connect Realvine frontend to a Node.js/Express backend.

---

## 📋 API Endpoints Required

### 1. GET /api/properties
Fetch all properties (with optional filters)

**Request:**
```http
GET /api/properties?search=villa&category=house&price=0-1000000
```

**Query Parameters:**
- `search` (string): Search term
- `category` (string): Property category
- `price` (string): Price range format "min-max"

**Response (200):**
```json
[
  {
    "id": 1,
    "title": "Luxury Villa",
    "price": 2500000,
    "location": "Miami Beach, FL",
    "category": "villa",
    "image": "https://example.com/villa.jpg",
    "images": [
      "https://example.com/villa1.jpg",
      "https://example.com/villa2.jpg"
    ],
    "area": 5500,
    "beds": 5,
    "baths": 4,
    "parking": 3,
    "description": "Stunning waterfront property...",
    "type": "villa"
  }
]
```

---

### 2. GET /api/properties/:id
Fetch single property details

**Request:**
```http
GET /api/properties/1
```

**Response (200):**
```json
{
  "id": 1,
  "title": "Luxury Villa",
  "price": 2500000,
  "location": "Miami Beach, FL",
  "category": "villa",
  "image": "https://example.com/villa.jpg",
  "images": [
    "https://example.com/villa1.jpg",
    "https://example.com/villa2.jpg",
    "https://example.com/villa3.jpg"
  ],
  "area": 5500,
  "beds": 5,
  "baths": 4,
  "parking": 3,
  "description": "Stunning waterfront villa with private beach access...",
  "type": "villa"
}
```

---

### 3. GET /api/properties/search/:term
Search properties by keyword

**Request:**
```http
GET /api/properties/search/miami%20villa
```

**Response (200):**
```json
[
  {
    "id": 1,
    "title": "Luxury Villa in Miami",
    "price": 2500000,
    ...
  }
]
```

---

### 4. POST /api/contact
Submit contact form

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "I'm interested in the villa property"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Message received. We'll contact you soon!"
}
```

**Response (400):**
```json
{
  "success": false,
  "error": "Invalid email format"
}
```

---

### 5. POST /api/wishlist (Optional)
Save property to user's wishlist

**Request:**
```json
{
  "userId": "user123",
  "propertyId": 1
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Added to wishlist"
}
```

---

### 6. POST /api/schedule-view (Optional)
Schedule a property viewing

**Request:**
```json
{
  "propertyId": 1,
  "userId": "user123",
  "date": "2024-04-15",
  "time": "10:00"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "View scheduled successfully"
}
```

---

## 🔧 Example Backend (Node.js/Express)

### Installation
```bash
npm init -y
npm install express cors dotenv mongoose
```

### Basic Setup (server.js)
```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const propertyRoutes = require('./routes/properties');
const contactRoutes = require('./routes/contact');

// Use routes
app.use('/api/properties', propertyRoutes);
app.use('/api/contact', contactRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

### Properties Route (routes/properties.js)
```javascript
const express = require('express');
const router = express.Router();

// Mock data (replace with MongoDB/Database)
const properties = [
  {
    id: 1,
    title: "Luxury Villa",
    price: 2500000,
    location: "Miami Beach, FL",
    category: "villa",
    image: "https://example.com/villa.jpg",
    images: ["https://example.com/villa1.jpg"],
    area: 5500,
    beds: 5,
    baths: 4,
    parking: 3,
    description: "Stunning waterfront property..."
  }
  // ... more properties
];

// GET all properties with filters
router.get('/', (req, res) => {
  let filtered = [...properties];
  
  // Search filter
  if (req.query.search) {
    const search = req.query.search.toLowerCase();
    filtered = filtered.filter(p =>
      p.title.toLowerCase().includes(search) ||
      p.location.toLowerCase().includes(search)
    );
  }
  
  // Category filter
  if (req.query.category) {
    filtered = filtered.filter(p =>
      p.category === req.query.category
    );
  }
  
  // Price filter
  if (req.query.price) {
    const [min, max] = req.query.price.split('-').map(Number);
    filtered = filtered.filter(p =>
      p.price >= min && (max ? p.price <= max : true)
    );
  }
  
  res.json(filtered);
});

// GET single property
router.get('/:id', (req, res) => {
  const property = properties.find(p => p.id === parseInt(req.params.id));
  
  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }
  
  res.json(property);
});

// Search properties
router.get('/search/:term', (req, res) => {
  const term = req.params.term.toLowerCase();
  const results = properties.filter(p =>
    p.title.toLowerCase().includes(term) ||
    p.location.toLowerCase().includes(term)
  );
  
  res.json(results);
});

module.exports = router;
```

### Contact Route (routes/contact.js)
```javascript
const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

// Validate email
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// POST contact form
router.post('/', (req, res) => {
  const { name, email, message } = req.body;
  
  // Validation
  if (!name || !email || !message) {
    return res.status(400).json({
      error: 'Missing required fields'
    });
  }
  
  if (!validateEmail(email)) {
    return res.status(400).json({
      error: 'Invalid email format'
    });
  }
  
  // TODO: Send email here
  // const transporter = nodemailer.createTransport({...});
  // await transporter.sendMail({...});
  
  // Log for now
  console.log('New contact:', { name, email, message });
  
  res.json({
    success: true,
    message: 'We received your message and will contact you soon!'
  });
});

module.exports = router;
```

---

## 🔄 Frontend Updates

### Update property.js fetchProperties()

**Before:**
```javascript
async fetchProperties() {
  return new Promise(resolve => {
    setTimeout(() => resolve(this.allProperties), 300);
  });
}
```

**After:**
```javascript
async fetchProperties(query = '') {
  try {
    let url = 'http://localhost:3000/api/properties';
    if (query) {
      url += `?search=${encodeURIComponent(query)}`;
    }
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch');
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching properties:', error);
    return [];
  }
}
```

### Update ui.js initSearchAndFilters()

**Add to search event:**
```javascript
elements.searchInput.addEventListener('input', debounce((e) => {
  const search = e.target.value;
  const category = elements.categoryFilter.value;
  const price = elements.priceFilter.value;
  
  // Build query string
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category) params.append('category', category);
  if (price) params.append('price', price);
  
  // Fetch from backend
  fetch(`http://localhost:3000/api/properties?${params}`)
    .then(res => res.json())
    .then(data => {
      propertyStore.properties = data;
      renderProperties();
    })
    .catch(err => console.error('Search error:', err));
}, 300));
```

### Update Contact Form

```javascript
export const initContactForm = () => {
  elements.contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(elements.contactForm);
    const data = Object.fromEntries(formData);

    try {
      const response = await fetch('http://localhost:3000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (response.ok) {
        showToast('Message sent successfully!', 'success');
        elements.contactForm.reset();
      } else {
        showToast(result.error || 'Failed to send message', 'error');
      }
    } catch (error) {
      console.error('Contact form error:', error);
      showToast('Error sending message', 'error');
    }
  });
};
```

---

## 🗄️ Database Schema (MongoDB)

### Properties Collection
```javascript
db.properties.insertOne({
  _id: ObjectId(),
  title: String,
  price: Number,
  location: String,
  category: String,
  image: String,
  images: [String],
  area: Number,
  beds: Number,
  baths: Number,
  parking: Number,
  description: String,
  type: String,
  createdAt: Date,
  updatedAt: Date
})
```

### Users Collection (Optional)
```javascript
db.users.insertOne({
  _id: ObjectId(),
  name: String,
  email: String,
  password: String, // Hashed
  wishlist: [Number], // Property IDs
  createdAt: Date
})
```

### Contacts Collection
```javascript
db.contacts.insertOne({
  _id: ObjectId(),
  name: String,
  email: String,
  message: String,
  propertyId: Number, // Optional
  status: String, // 'new', 'responded', 'closed'
  createdAt: Date
})
```

---

## 🔐 CORS Configuration

### For Development
```javascript
const cors = require('cors');
app.use(cors());
```

### For Production
```javascript
const cors = require('cors');
app.use(cors({
  origin: 'https://yourdomain.com',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## 🚀 Deployment

### Environment Variables (.env)
```
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/realvine
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
FRONTEND_URL=https://yourdomain.com
```

### Frontend API URL
Update in production:
```javascript
// utils.js or config file
export const API_BASE_URL = 
  process.env.NODE_ENV === 'production'
    ? 'https://api.yourdomain.com'
    : 'http://localhost:3000';
```

---

## 📊 Example Curl Requests

### Get all properties
```bash
curl http://localhost:3000/api/properties
```

### Get with filters
```bash
curl "http://localhost:3000/api/properties?search=villa&category=villa&price=2000000-3000000"
```

### Get single property
```bash
curl http://localhost:3000/api/properties/1
```

### Submit contact form
```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","message":"Interested in property"}'
```

---

## ✅ Testing API

Use Postman or Insomnia to test endpoints:
1. Import collection from generated file
2. Set environment variables
3. Run requests
4. Verify responses

---

**Backend Integration Complete! Ready for Production 🎉**
