/*
SwiftShip Express - Enhanced JavaScript with Product Categories Gallery
Updated version with improved filtering and removed logo animation
*/

// Mobile menu functionality
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-links a');

mobileMenuToggle.addEventListener('click', () => {
    mobileMenuToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : 'auto';
});

// Close mobile menu when clicking on links
mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileMenuToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!mobileMenuToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenuToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// Enhanced navbar scroll effect (removed logo parallax)
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    const scrolled = window.scrollY;
    
    if (scrolled > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Product Categories Gallery Class
class ProductGallery {
    constructor() {
        this.currentFilter = 'all';
        this.currentImageIndex = 0;
        this.galleryItems = [];
        this.filteredItems = [];
        this.isModalOpen = false;
        
        this.init();
    }
    
    init() {
        this.setupGalleryItems();
        this.setupFilterButtons();
        this.setupModal();
        this.setupKeyboardNavigation();
        this.setupIntersectionObserver();
        this.preloadImages();
        this.setupActionButtons();
        
        // Initial filter application - show all items
        setTimeout(() => {
            this.filterGallery('all');
        }, 100);
        
        console.log('📦 Product Categories Gallery Initialized Successfully!');
    }
    
    setupGalleryItems() {
        this.galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
        console.log(`Found ${this.galleryItems.length} gallery items`);
        
        this.galleryItems.forEach((item, index) => {
            const expandBtn = item.querySelector('.gallery-expand');
            if (expandBtn) {
                expandBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openModal(index);
                });
            }
            
            // Add click handler to entire item
            item.addEventListener('click', () => {
                this.openModal(index);
            });
            
            // Add loading animation
            item.classList.add('loading');
            setTimeout(() => {
                item.classList.remove('loading');
            }, Math.random() * 1000 + 500);
        });
    }
    
    setupFilterButtons() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        console.log(`Found ${filterButtons.length} filter buttons`);
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const filter = btn.dataset.filter;
                console.log(`Filter clicked: ${filter}`);
                
                this.setActiveFilter(btn);
                this.filterGallery(filter);
                
                // Add click animation
                btn.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    btn.style.transform = '';
                }, 150);
                
                // Track filter usage
                this.trackFilterUsage(filter);
            });
        });
    }
    
    setActiveFilter(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }
    
    filterGallery(filter) {
        this.currentFilter = filter;
        console.log(`Filtering gallery by: ${filter}`);
        
        // Add stagger animation delay
        let visibleCount = 0;
        
        this.galleryItems.forEach((item, index) => {
            const category = item.dataset.category;
            const shouldShow = filter === 'all' || category === filter;
            
            console.log(`Item ${index}: category=${category}, shouldShow=${shouldShow}`);
            
            setTimeout(() => {
                if (shouldShow) {
                    item.classList.remove('hide');
                    item.classList.add('show');
                    item.style.display = 'block';
                    item.style.animation = `galleryItemEntrance 0.6s ease-out ${visibleCount * 0.1}s forwards`;
                    visibleCount++;
                } else {
                    item.classList.remove('show');
                    item.classList.add('hide');
                    // Don't hide completely, just make invisible for smooth transition
                    setTimeout(() => {
                        if (item.classList.contains('hide')) {
                            item.style.display = 'none';
                        }
                    }, 600);
                }
            }, index * 50);
        });
        
        // Update filtered items for modal navigation
        this.updateFilteredItems();
        
        // Add filter change animation
        this.animateFilterChange();
        
        // Update URL hash for bookmarking
        if (filter !== 'all') {
            window.history.replaceState(null, null, `#products-${filter}`);
        } else {
            window.history.replaceState(null, null, '#gallery');
        }
        
        console.log(`Filter applied. Visible items: ${visibleCount}`);
    }
    
    updateFilteredItems() {
        this.filteredItems = this.galleryItems.filter(item => {
            const category = item.dataset.category;
            return this.currentFilter === 'all' || category === this.currentFilter;
        });
        console.log(`Filtered items count: ${this.filteredItems.length}`);
    }
    
    animateFilterChange() {
        const galleryGrid = document.querySelector('.gallery-grid');
        if (galleryGrid) {
            galleryGrid.style.transform = 'scale(0.98)';
            galleryGrid.style.opacity = '0.7';
            
            setTimeout(() => {
                galleryGrid.style.transform = 'scale(1)';
                galleryGrid.style.opacity = '1';
            }, 200);
        }
    }
    
    setupModal() {
        this.modal = document.getElementById('galleryModal');
        this.modalImage = document.getElementById('modalImage');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalDescription = document.getElementById('modalDescription');
        this.currentImageSpan = document.getElementById('currentImage');
        this.totalImagesSpan = document.getElementById('totalImages');
        
        // Close button
        const closeBtn = document.getElementById('modalClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeModal();
            });
        }
        
        // Backdrop click
        const backdrop = document.querySelector('.modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', () => {
                this.closeModal();
            });
        }
        
        // Navigation buttons
        const prevBtn = document.getElementById('modalPrev');
        const nextBtn = document.getElementById('modalNext');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.navigateModal(-1);
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.navigateModal(1);
            });
        }
        
        // Touch/swipe support
        this.setupTouchNavigation();
    }
    
    setupActionButtons() {
        // Quote button functionality
        document.addEventListener('click', (e) => {
            if (e.target.closest('.quote-btn')) {
                e.preventDefault();
                this.handleQuoteRequest();
            }
            
            if (e.target.closest('.ship-btn')) {
                e.preventDefault();
                this.handleShipNow();
            }
        });
    }
    
    handleQuoteRequest() {
        if (this.filteredItems.length === 0) return;
        
        const currentItem = this.filteredItems[this.currentImageIndex];
        const category = currentItem.dataset.category;
        const expandBtn = currentItem.querySelector('.gallery-expand');
        const productTitle = expandBtn ? expandBtn.dataset.title : 'Selected Product';
        
        // Create quote request notification
        this.showNotification(`Quote request for ${productTitle}`, 'success');
        
        // Scroll to contact form and pre-fill category
        setTimeout(() => {
            this.closeModal();
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
                
                // Pre-fill the service dropdown
                const serviceSelect = document.getElementById('service');
                if (serviceSelect) {
                    serviceSelect.value = category;
                    serviceSelect.style.background = 'rgba(37, 99, 235, 0.1)';
                    setTimeout(() => {
                        serviceSelect.style.background = '';
                    }, 2000);
                }
                
                // Pre-fill message with product info
                const messageTextarea = document.getElementById('message');
                if (messageTextarea) {
                    messageTextarea.value = `I would like to get a quote for shipping: ${productTitle}. Please provide pricing and delivery options.`;
                    messageTextarea.focus();
                }
            }
        }, 500);
    }
    
    handleShipNow() {
        if (this.filteredItems.length === 0) return;
        
        const currentItem = this.filteredItems[this.currentImageIndex];
        const expandBtn = currentItem.querySelector('.gallery-expand');
        const productTitle = expandBtn ? expandBtn.dataset.title : 'Selected Product';
        
        // Create ship now notification
        this.showNotification(`Redirecting to shipping form for ${productTitle}`, 'info');
        
        // Simulate redirect to shipping portal
        setTimeout(() => {
            this.closeModal();
            this.showNotification('Shipping portal would open here in a real application', 'info');
        }, 1000);
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--gradient-tertiary)' : type === 'error' ? '#ef4444' : 'var(--gradient-primary)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: var(--shadow-lg);
            z-index: 10002;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 4000);
    }
    
    setupTouchNavigation() {
        let startX = 0;
        let startY = 0;
        
        if (this.modalImage) {
            this.modalImage.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
                startY = e.touches[0].clientY;
            });
            
            this.modalImage.addEventListener('touchend', (e) => {
                if (!startX || !startY) return;
                
                const endX = e.changedTouches[0].clientX;
                const endY = e.changedTouches[0].clientY;
                
                const diffX = startX - endX;
                const diffY = startY - endY;
                
                // Only handle horizontal swipes
                if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                    if (diffX > 0) {
                        this.navigateModal(1); // Swipe left - next image
                    } else {
                        this.navigateModal(-1); // Swipe right - previous image
                    }
                }
                
                startX = 0;
                startY = 0;
            });
        }
    }
    
    openModal(index) {
        this.updateFilteredItems();
        
        // Find the index in filtered items
        const actualItem = this.galleryItems[index];
        this.currentImageIndex = this.filteredItems.indexOf(actualItem);
        
        if (this.currentImageIndex === -1) {
            this.currentImageIndex = 0;
        }
        
        this.updateModalContent();
        if (this.modal) {
            this.modal.classList.add('active');
        }
        this.isModalOpen = true;
        document.body.style.overflow = 'hidden';
        
        // Add modal opening animation
        this.animateModalOpen();
        
        // Preload adjacent images
        this.preloadAdjacentImages();
        
        // Track modal opens
        this.trackModalOpen();
    }
    
    closeModal() {
        if (this.modal) {
            this.modal.classList.remove('active');
        }
        this.isModalOpen = false;
        document.body.style.overflow = 'auto';
        
        // Add closing animation
        this.animateModalClose();
    }
    
    navigateModal(direction) {
        if (this.filteredItems.length === 0) return;
        
        this.currentImageIndex += direction;
        
        if (this.currentImageIndex >= this.filteredItems.length) {
            this.currentImageIndex = 0;
        } else if (this.currentImageIndex < 0) {
            this.currentImageIndex = this.filteredItems.length - 1;
        }
        
        this.updateModalContent();
        this.animateImageTransition(direction);
        this.preloadAdjacentImages();
    }
    
    updateModalContent() {
        if (this.filteredItems.length === 0) return;
        
        const currentItem = this.filteredItems[this.currentImageIndex];
        const expandBtn = currentItem.querySelector('.gallery-expand');
        
        if (expandBtn && this.modalImage && this.modalTitle && this.modalDescription) {
            const imageUrl = expandBtn.dataset.image;
            const title = expandBtn.dataset.title;
            const description = expandBtn.dataset.description;
            
            this.modalImage.src = imageUrl;
            this.modalImage.alt = title;
            this.modalTitle.textContent = title;
            this.modalDescription.textContent = description;
            
            if (this.currentImageSpan) {
                this.currentImageSpan.textContent = this.currentImageIndex + 1;
            }
            if (this.totalImagesSpan) {
                this.totalImagesSpan.textContent = this.filteredItems.length;
            }
        }
    }
    
    animateModalOpen() {
        const modalContent = document.querySelector('.modal-content');
        if (modalContent) {
            modalContent.style.transform = 'scale(0.8) translateY(50px) rotateX(10deg)';
            modalContent.style.opacity = '0';
            
            setTimeout(() => {
                modalContent.style.transform = 'scale(1) translateY(0) rotateX(0deg)';
                modalContent.style.opacity = '1';
            }, 50);
        }
    }
    
    animateModalClose() {
        const modalContent = document.querySelector('.modal-content');
        if (modalContent) {
            modalContent.style.transform = 'scale(0.9) translateY(30px)';
            modalContent.style.opacity = '0';
            
            setTimeout(() => {
                modalContent.style.transform = 'scale(1) translateY(0)';
                modalContent.style.opacity = '1';
            }, 400);
        }
    }
    
    animateImageTransition(direction) {
        if (!this.modalImage) return;
        
        const translateX = direction > 0 ? '20px' : '-20px';
        
        this.modalImage.style.transform = `translateX(${translateX}) scale(0.95)`;
        this.modalImage.style.opacity = '0.7';
        
        setTimeout(() => {
            this.modalImage.style.transform = 'translateX(0) scale(1)';
            this.modalImage.style.opacity = '1';
        }, 150);
    }
    
    preloadAdjacentImages() {
        const preloadIndexes = [
            this.currentImageIndex - 1,
            this.currentImageIndex + 1
        ];
        
        preloadIndexes.forEach(index => {
            if (index >= 0 && index < this.filteredItems.length) {
                const item = this.filteredItems[index];
                const expandBtn = item.querySelector('.gallery-expand');
                if (expandBtn) {
                    const img = new Image();
                    img.src = expandBtn.dataset.image;
                }
            }
        });
    }
    
    preloadImages() {
        // Preload all gallery images for better performance
        this.galleryItems.forEach(item => {
            const expandBtn = item.querySelector('.gallery-expand');
            if (expandBtn) {
                const img = new Image();
                img.src = expandBtn.dataset.image;
            }
        });
    }
    
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (!this.isModalOpen) return;
            
            switch(e.key) {
                case 'Escape':
                    this.closeModal();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.navigateModal(-1);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.navigateModal(1);
                    break;
                case ' ':
                    e.preventDefault();
                    this.navigateModal(1);
                    break;
                case 'q':
                case 'Q':
                    e.preventDefault();
                    this.handleQuoteRequest();
                    break;
                case 's':
                case 'S':
                    e.preventDefault();
                    this.handleShipNow();
                    break;
            }
        });
    }
    
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                    
                    // Add staggered animation for gallery items
                    if (entry.target.classList.contains('gallery-item')) {
                        const delay = Array.from(entry.target.parentElement.children).indexOf(entry.target) * 100;
                        setTimeout(() => {
                            entry.target.style.animation = 'galleryItemEntrance 0.8s ease-out forwards';
                        }, delay);
                    }
                }
            });
        }, observerOptions);
        
        // Observe gallery items and other animated elements
        document.querySelectorAll('.gallery-item, .gallery-filters, .gallery-subtitle').forEach(el => {
            observer.observe(el);
        });
    }
    
    // Analytics and tracking methods
    trackFilterUsage(filter) {
        console.log(`📊 Filter used: ${filter}`);
        // In a real application, this would send data to analytics
    }
    
    trackModalOpen() {
        if (this.filteredItems.length > 0) {
            const currentItem = this.filteredItems[this.currentImageIndex];
            const category = currentItem.dataset.category;
            console.log(`📊 Product viewed: ${category}`);
        }
        // In a real application, this would send data to analytics
    }
    
    // Public methods for external control
    showCategory(category) {
        const filterBtn = document.querySelector(`[data-filter="${category}"]`);
        if (filterBtn) {
            this.setActiveFilter(filterBtn);
            this.filterGallery(category);
        }
    }
    
    openImageByIndex(index) {
        if (index >= 0 && index < this.galleryItems.length) {
            this.openModal(index);
        }
    }
    
    getGalleryStats() {
        return {
            totalProducts: this.galleryItems.length,
            currentFilter: this.currentFilter,
            filteredCount: this.filteredItems.length,
            isModalOpen: this.isModalOpen,
            currentImageIndex: this.currentImageIndex,
            categories: ['electronics', 'fashion', 'home', 'food', 'medical', 'industrial']
        };
    }
}

// Enhanced Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -80px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
            
            // Add shipping-themed stagger effects
            if (entry.target.classList.contains('skill-tag')) {
                const skillTags = entry.target.parentElement.querySelectorAll('.skill-tag');
                skillTags.forEach((tag, index) => {
                    setTimeout(() => {
                        tag.style.transform = 'translateY(0) scale(1)';
                        tag.style.opacity = '1';
                    }, index * 100);
                });
            }
        }
    });
}, observerOptions);

// Staggered animation for service cards (portfolio items)
const servicesObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const items = entry.target.querySelectorAll('.portfolio-item');
            items.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('animate');
                    // Add shipping-themed bounce effect
                    item.style.animation = `serviceCardEntrance 0.6s ease-out ${index * 150}ms forwards`;
                }, index * 150);
            });
        }
    });
}, { threshold: 0.1 });

// Add service card entrance animation
const style = document.createElement('style');
style.textContent = `
    @keyframes serviceCardEntrance {
        0% {
            transform: translateY(50px) scale(0.9);
            opacity: 0;
        }
        50% {
            transform: translateY(-10px) scale(1.02);
        }
        100% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
    }
    
    @keyframes slideInRight {
        0% {
            transform: translateX(100%);
            opacity: 0;
        }
        100% {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        0% {
            transform: translateX(0);
            opacity: 1;
        }
        100% {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .notification-icon {
        font-size: 1.2rem;
    }
    
    .notification-message {
        font-size: 0.9rem;
        font-weight: 500;
    }
`;
document.head.appendChild(style);

// Observe all animation elements
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right');
    animatedElements.forEach(el => observer.observe(el));

    const servicesSection = document.querySelector('.portfolio-grid');
    if (servicesSection) {
        servicesObserver.observe(servicesSection);
    }

    // Initialize shipping tracker animation
    initShippingTracker();
    
    // Initialize floating elements animation
    initFloatingElements();

    // Initialize product gallery
    const productGallery = new ProductGallery();
    window.productGallery = productGallery; // Make globally accessible
    
    // Handle URL hash for direct category access
    const hash = window.location.hash;
    if (hash.startsWith('#products-')) {
        const category = hash.replace('#products-', '');
        setTimeout(() => {
            productGallery.showCategory(category);
        }, 1000);
    }
});

// Enhanced smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            
            // Add shipping-themed scroll effect
            const scrollDuration = 1000;
            const startPosition = window.pageYOffset;
            const distance = offsetTop - startPosition;
            let startTime = null;

            function scrollAnimation(currentTime) {
                if (startTime === null) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const run = easeInOutCubic(timeElapsed, startPosition, distance, scrollDuration);
                window.scrollTo(0, run);
                if (timeElapsed < scrollDuration) requestAnimationFrame(scrollAnimation);
            }

            function easeInOutCubic(t, b, c, d) {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t * t + b;
                t -= 2;
                return c / 2 * (t * t * t + 2) + b;
            }

            requestAnimationFrame(scrollAnimation);
        }
    });
});

// Enhanced form submission with shipping-themed feedback
document.querySelector('.contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    
    // Add shipping-themed loading states
    const loadingStates = [
        'Processing Quote...',
        'Calculating Routes...',
        'Checking Availability...',
        'Finalizing Details...'
    ];
    
    let currentState = 0;
    submitBtn.disabled = true;
    submitBtn.style.background = 'linear-gradient(135deg, #94a3b8, #64748b)';
    
    const loadingInterval = setInterval(() => {
        submitBtn.textContent = loadingStates[currentState];
        currentState = (currentState + 1) % loadingStates.length;
    }, 500);
    
    // Simulate form submission with shipping-themed success
    setTimeout(() => {
        clearInterval(loadingInterval);
        submitBtn.textContent = 'Quote Sent! 📦✈️';
        submitBtn.style.background = 'linear-gradient(135deg, #16a34a, #15803d)';
        
        // Add success animation with shipping theme
        submitBtn.style.transform = 'scale(1.05)';
        submitBtn.style.boxShadow = '0 0 20px rgba(22, 163, 74, 0.5)';
        
        // Create floating shipping icons
        createFloatingIcons();
        
        setTimeout(() => {
            submitBtn.style.transform = 'scale(1)';
            submitBtn.style.boxShadow = '';
        }, 300);
        
        setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            submitBtn.style.background = '';
            document.querySelector('.contact-form').reset();
        }, 4000);
    }, 3000);
});

// Create floating shipping icons animation
function createFloatingIcons() {
    const icons = ['📦', '🚚', '✈️', '🚢', '📋'];
    const submitBtn = document.querySelector('.submit-btn');
    const btnRect = submitBtn.getBoundingClientRect();
    
    icons.forEach((icon, index) => {
        const iconElement = document.createElement('div');
        iconElement.textContent = icon;
        iconElement.style.cssText = `
            position: fixed;
            left: ${btnRect.left + btnRect.width / 2}px;
            top: ${btnRect.top + btnRect.height / 2}px;
            font-size: 1.5rem;
            pointer-events: none;
            z-index: 9999;
            animation: floatAway 2s ease-out forwards;
            animation-delay: ${index * 0.2}s;
        `;
        
        document.body.appendChild(iconElement);
        
        setTimeout(() => {
            iconElement.remove();
        }, 2500);
    });
}

// Add float away animation for icons
const floatAwayStyle = document.createElement('style');
floatAwayStyle.textContent = `
    @keyframes floatAway {
        0% {
            transform: translate(0, 0) scale(1) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translate(${Math.random() * 200 - 100}px, -100px) scale(0.5) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(floatAwayStyle);

// Enhanced parallax effect for hero background (removed logo parallax)
let ticking = false;

function updateParallax() {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const rate = scrolled * -0.3;
    
    // Add shipping-themed parallax layers
    const shapes = document.querySelectorAll('.floating-shapes .shape');
    shapes.forEach((shape, index) => {
        const speed = 0.1 + (index * 0.05);
        const yPos = scrolled * speed;
        shape.style.transform = `translateY(${yPos}px)`;
    });
    
    if (hero) {
        hero.style.transform = `translateY(${rate}px)`;
    }
    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
    }
});

// Initialize shipping tracker animation
function initShippingTracker() {
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        // Add animated shipping route line
        const routeLine = document.createElement('div');
        routeLine.style.cssText = `
            position: absolute;
            top: 50%;
            left: -100px;
            width: 200px;
            height: 2px;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent);
            animation: shipmentTracker 4s ease-in-out infinite;
            z-index: 1;
        `;
        heroContent.appendChild(routeLine);
    }
}

// Add shipment tracker animation
const trackerStyle = document.createElement('style');
trackerStyle.textContent = `
    @keyframes shipmentTracker {
        0% {
            left: -200px;
            opacity: 0;
        }
        50% {
            opacity: 1;
        }
        100% {
            left: calc(100% + 200px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(trackerStyle);

// Initialize floating elements with shipping theme
function initFloatingElements() {
    // Add subtle floating shipping elements to the background
    const floatingContainer = document.createElement('div');
    floatingContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
        overflow: hidden;
    `;
    
    const shippingElements = ['📦', '🚚', '✈️', '🚢'];
    
    for (let i = 0; i < 6; i++) {
        const element = document.createElement('div');
        element.textContent = shippingElements[Math.floor(Math.random() * shippingElements.length)];
        element.style.cssText = `
            position: absolute;
            font-size: 2rem;
            opacity: 0.1;
            animation: backgroundFloat ${15 + Math.random() * 10}s ease-in-out infinite;
            animation-delay: ${Math.random() * 5}s;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
        `;
        floatingContainer.appendChild(element);
    }
    
    document.body.appendChild(floatingContainer);
}

// Add background float animation
const backgroundFloatStyle = document.createElement('style');
backgroundFloatStyle.textContent = `
    @keyframes backgroundFloat {
        0%, 100% {
            transform: translateY(0px) translateX(0px) rotate(0deg);
            opacity: 0.05;
        }
        25% {
            transform: translateY(-30px) translateX(20px) rotate(90deg);
            opacity: 0.1;
        }
        50% {
            transform: translateY(-60px) translateX(-10px) rotate(180deg);
            opacity: 0.15;
        }
        75% {
            transform: translateY(-30px) translateX(30px) rotate(270deg);
            opacity: 0.1;
        }
    }
`;
document.head.appendChild(backgroundFloatStyle);

// Add enhanced hover effects to service cards
document.querySelectorAll('.portfolio-item').forEach((card, index) => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-15px) scale(1.02) rotateY(5deg)';
        card.style.boxShadow = '0 25px 50px -12px rgba(37, 99, 235, 0.3)';
        
        // Add shipping-themed hover sound effect (visual feedback)
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            background: radial-gradient(circle, rgba(37, 99, 235, 0.3) 0%, transparent 70%);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            animation: rippleEffect 0.6s ease-out;
            pointer-events: none;
            z-index: 1;
        `;
        card.style.position = 'relative';
        card.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1) rotateY(0deg)';
        card.style.boxShadow = '';
    });
});

// Add ripple effect animation
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes rippleEffect {
        0% {
            width: 0;
            height: 0;
            opacity: 1;
        }
        100% {
            width: 300px;
            height: 300px;
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// Add enhanced skill tag interactions
document.querySelectorAll('.skill-tag').forEach(tag => {
    tag.addEventListener('mouseenter', () => {
        tag.style.transform = 'translateY(-2px) scale(1.05) rotateZ(2deg)';
        tag.style.boxShadow = '0 10px 20px rgba(37, 99, 235, 0.3)';
    });
    
    tag.addEventListener('mouseleave', () => {
        tag.style.transform = 'translateY(0) scale(1) rotateZ(0deg)';
        tag.style.boxShadow = '';
    });
    
    // Add click effect for shipping services
    tag.addEventListener('click', () => {
        tag.style.animation = 'tagPulse 0.3s ease-out';
        setTimeout(() => {
            tag.style.animation = '';
        }, 300);
    });
});

// Add tag pulse animation
const tagPulseStyle = document.createElement('style');
tagPulseStyle.textContent = `
    @keyframes tagPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(tagPulseStyle);

// Keyboard navigation for accessibility and product gallery shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
        mobileMenuToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    // Add product category keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
        const categoryMap = {
            '1': 'all',
            '2': 'electronics',
            '3': 'fashion',
            '4': 'home',
            '5': 'food',
            '6': 'medical',
            '7': 'industrial'
        };
        
        if (categoryMap[e.key]) {
            e.preventDefault();
            if (window.productGallery) {
                window.productGallery.showCategory(categoryMap[e.key]);
            }
        }
        
        switch(e.key) {
            case 't':
                e.preventDefault();
                // Simulate tracking shortcut
                const trackingAlert = document.createElement('div');
                trackingAlert.textContent = '📦 Quick Track: Press Ctrl+T';
                trackingAlert.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--gradient-primary);
                    color: white;
                    padding: 1rem;
                    border-radius: 10px;
                    z-index: 9999;
                    animation: slideInRight 0.3s ease-out;
                `;
                document.body.appendChild(trackingAlert);
                setTimeout(() => {
                    trackingAlert.remove();
                }, 3000);
                break;
        }
    }
});

// Initialize shipping-themed cursor effects
document.addEventListener('mousemove', (e) => {
    // Add subtle shipping trail effect
    if (Math.random() < 0.1) { // Only occasionally to avoid performance issues
        const trail = document.createElement('div');
        trail.textContent = '·';
        trail.style.cssText = `
            position: fixed;
            left: ${e.clientX}px;
            top: ${e.clientY}px;
            color: rgba(37, 99, 235, 0.3);
            font-size: 0.5rem;
            pointer-events: none;
            z-index: 9998;
            animation: trailFade 1s ease-out forwards;
        `;
        document.body.appendChild(trail);
        
        setTimeout(() => {
            trail.remove();
        }, 1000);
    }
});

// Add trail fade animation
const trailFadeStyle = document.createElement('style');
trailFadeStyle.textContent = `
    @keyframes trailFade {
        0% {
            opacity: 1;
            transform: scale(1);
        }
        100% {
            opacity: 0;
            transform: scale(0.5) translateY(-20px);
        }
    }
`;
document.head.appendChild(trailFadeStyle);

// Add performance optimization for animations
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (prefersReducedMotion.matches) {
    // Disable animations for users who prefer reduced motion
    const style = document.createElement('style');
    style.textContent = `
        *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
    `;
    document.head.appendChild(style);
}

// Initialize all shipping-themed enhancements
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚚 SwiftShip Express - Website with Product Categories Gallery Loaded Successfully!');
    
    // Add loading complete animation
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease-in';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // Display keyboard shortcuts info
    console.log(`
🎮 Product Gallery Keyboard Shortcuts:
- ESC: Close modal
- ← →: Navigate images
- Space: Next image
- Q: Get Quote
- S: Ship Now
- Ctrl + 1-7: Quick category filter
- Ctrl + T: Quick tracking
    `);
});