# 🚚 SwiftShip Express - Shipping Agency Website

A modern, responsive website for a shipping and logistics company featuring an interactive product gallery, contact forms with PHP email integration, and professional design elements.

![SwiftShip Express](https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80)

## ✨ Features

### 🎨 **Modern Design**
- Responsive design that works on all devices
- Professional gradient backgrounds and animations
- Real shipping and logistics imagery from Unsplash
- Smooth scroll animations and interactive elements
- Mobile-first approach with hamburger menu

### 📦 **Interactive Product Gallery**
- Filterable product categories (Electronics, Fashion, Home & Garden, Medical, Industrial)
- Lightbox modal with detailed product information
- Smooth animations and transitions
- Touch/swipe support for mobile devices
- Keyboard navigation support

### 📧 **Contact System**
- PHP-powered contact form with email notifications
- Admin email notifications with detailed customer information
- Customer confirmation emails
- Form validation and error handling
- Fallback file logging system
- Anti-spam protection

### 🌐 **Social Media Integration**
- Professional social media icons with hover effects
- Brand-specific color animations
- Links to Facebook, Twitter, LinkedIn, Instagram, YouTube
- Responsive social media layout

### 🚀 **Performance & Accessibility**
- Optimized images and animations
- Screen reader friendly
- Keyboard navigation support
- Reduced motion support for accessibility
- Fast loading times

## 📁 Project Structure

```
swiftship-express/
├── index.html              # Main website file
├── styles.css              # Main stylesheet
├── script.js               # Interactive functionality
├── form-handler.js         # Form submission handling
├── send_quote.php          # PHP email processing
├── test_email.php          # Email testing utility
├── email-troubleshooting.html # Email setup guide
├── logs/                   # Auto-generated logs directory
│   ├── debug.log          # Debug information
│   ├── quote_requests.txt # Form submissions backup
│   └── test_write.txt     # File write test
└── README.md              # This file
```

## 🛠️ Installation & Setup

### **Prerequisites**
- Web server with PHP support (Apache, Nginx, etc.)
- PHP 7.0 or higher
- Email functionality enabled on server

### **Quick Setup**

1. **Download/Clone the project**
   ```bash
   git clone https://github.com/yourusername/swiftship-express.git
   cd swiftship-express