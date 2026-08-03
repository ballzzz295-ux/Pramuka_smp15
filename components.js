/* ===== ADDITIONAL COMPONENTS FUNCTIONALITY ===== */

// ===== FAQ ACCORDION =====
class FAQAccordion {
    constructor() {
        this.faqItems = document.querySelectorAll('.faq-item');
        this.init();
    }
    
    init() {
        this.faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => this.toggleFAQ(item));
        });
    }
    
    toggleFAQ(item) {
        const isActive = item.classList.contains('active');
        
        // Close all FAQ items
        this.faqItems.forEach(faq => {
            faq.classList.remove('active');
        });
        
        // Open clicked item if it wasn't already active
        if (!isActive) {
            item.classList.add('active');
        }
    }
}

// ===== GALLERY FILTER =====
class GalleryFilter {
    constructor() {
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.galleryItems = document.querySelectorAll('.gallery-item');
        this.loadMoreBtn = document.getElementById('load-more-gallery');
        this.visibleItems = 6;
        this.currentFilter = 'all';
        
        this.init();
    }
    
    init() {
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.filterGallery(btn));
        });
        
        if (this.loadMoreBtn) {
            this.loadMoreBtn.addEventListener('click', () => this.loadMoreItems());
        }
        
        this.showItems();
    }
    
    filterGallery(btn) {
        const filter = btn.getAttribute('data-filter');
        
        // Update active button
        this.filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Filter items
        this.currentFilter = filter;
        this.visibleItems = 6;
        this.showItems();
    }
    
    showItems() {
        let visibleCount = 0;
        
        this.galleryItems.forEach(item => {
            const category = item.getAttribute('data-category');
            const shouldShow = this.currentFilter === 'all' || category === this.currentFilter;
            
            if (shouldShow && visibleCount < this.visibleItems) {
                item.style.display = 'block';
                item.classList.add('fade-in-up');
                visibleCount++;
            } else {
                item.style.display = 'none';
            }
        });
        
        // Update load more button
        if (this.loadMoreBtn) {
            const remainingItems = this.getRemainingItemsCount();
            if (remainingItems > 0) {
                this.loadMoreBtn.style.display = 'inline-flex';
                this.loadMoreBtn.querySelector('span').textContent = `Muat ${Math.min(6, remainingItems)} Foto Lagi`;
            } else {
                this.loadMoreBtn.style.display = 'none';
            }
        }
    }
    
    getRemainingItemsCount() {
        let totalItems = 0;
        this.galleryItems.forEach(item => {
            const category = item.getAttribute('data-category');
            if (this.currentFilter === 'all' || category === this.currentFilter) {
                totalItems++;
            }
        });
        return totalItems - this.visibleItems;
    }
    
    loadMoreItems() {
        this.visibleItems += 6;
        this.showItems();
    }
}

// ===== CONTACT FORM =====
class ContactForm {
    constructor() {
        this.form = document.getElementById('contact-form');
        this.submitBtn = this.form?.querySelector('.form-submit');
        this.init();
    }
    
    init() {
        if (!this.form) return;
        
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Add input validation
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearErrors(input));
        });
    }
    
    handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            return;
        }
        
        this.showLoading();
        
        // Simulate form submission
        setTimeout(() => {
            this.showSuccess();
            this.form.reset();
        }, 2000);
    }
    
    validateForm() {
        const inputs = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    validateField(field) {
        const value = field.value.trim();
        const fieldType = field.type;
        
        this.clearErrors(field);
        
        if (field.hasAttribute('required') && !value) {
            this.showError(field, 'Field ini harus diisi');
            return false;
        }
        
        if (fieldType === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                this.showError(field, 'Format email tidak valid');
                return false;
            }
        }
        
        if (fieldType === 'tel' && value) {
            const phoneRegex = /^[\+]?[0-9\-\s\(\)]+$/;
            if (!phoneRegex.test(value) || value.length < 8) {
                this.showError(field, 'Format nomor telepon tidak valid');
                return false;
            }
        }
        
        return true;
    }
    
    showError(field, message) {
        field.style.borderColor = 'var(--accent-maroon)';
        
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('span');
            errorElement.className = 'field-error';
            field.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.cssText = `
            color: var(--accent-maroon);
            font-size: var(--font-size-xs);
            margin-top: var(--spacing-xs);
            display: block;
        `;
    }
    
    clearErrors(field) {
        field.style.borderColor = '';
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }
    
    showLoading() {
        const originalText = this.submitBtn.innerHTML;
        this.submitBtn.disabled = true;
        this.submitBtn.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            <span>Mengirim...</span>
        `;
        
        this.submitBtn.dataset.originalText = originalText;
    }
    
    showSuccess() {
        this.submitBtn.disabled = false;
        this.submitBtn.innerHTML = `
            <i class="fas fa-check"></i>
            <span>Pesan Terkirim!</span>
        `;
        this.submitBtn.style.background = 'var(--accent-green)';
        
        setTimeout(() => {
            this.submitBtn.innerHTML = this.submitBtn.dataset.originalText;
            this.submitBtn.style.background = '';
        }, 3000);
    }
}

// ===== BACK TO TOP BUTTON =====
class BackToTop {
    constructor() {
        this.createButton();
        this.init();
    }
    
    createButton() {
        this.button = document.getElementById('back-to-top');
        if (!this.button) {
            this.button = document.createElement('button');
            this.button.id = 'back-to-top';
            this.button.className = 'back-to-top';
            this.button.innerHTML = '<i class="fas fa-arrow-up"></i>';
            this.button.setAttribute('aria-label', 'Kembali ke atas');
            document.body.appendChild(this.button);
        }
    }
    
    init() {
        window.addEventListener('scroll', () => this.toggleVisibility());
        this.button.addEventListener('click', () => this.scrollToTop());
    }
    
    toggleVisibility() {
        if (window.scrollY > 300) {
            this.button.classList.add('show');
        } else {
            this.button.classList.remove('show');
        }
    }
    
    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// ===== COUNTER ANIMATION =====
class CounterAnimation {
    constructor() {
        this.counters = document.querySelectorAll('.stat-number[data-target]');
        this.init();
    }
    
    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        this.counters.forEach(counter => observer.observe(counter));
    }
    
    animateCounter(element) {
        const target = parseInt(element.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            element.textContent = Math.floor(current);
            
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            }
        }, 16);
    }
}

// ===== NEWS LOADER =====
class NewsLoader {
    constructor() {
        this.loadMoreBtn = document.getElementById('load-more-news');
        this.currentPage = 1;
        this.init();
    }
    
    init() {
        if (this.loadMoreBtn) {
            this.loadMoreBtn.addEventListener('click', () => this.loadMoreNews());
        }
    }
    
    loadMoreNews() {
        this.loadMoreBtn.disabled = true;
        this.loadMoreBtn.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            Memuat...
        `;
        
        // Simulate loading
        setTimeout(() => {
            this.currentPage++;
            this.loadMoreBtn.disabled = false;
            this.loadMoreBtn.innerHTML = `
                <i class="fas fa-plus"></i>
                Muat Berita Lainnya
            `;
            
            // Hide button after 3 pages
            if (this.currentPage >= 3) {
                this.loadMoreBtn.style.display = 'none';
            }
        }, 1500);
    }
}

// ===== LAZY LOADING =====
class LazyLoader {
    constructor() {
        this.images = document.querySelectorAll('img[data-src]');
        this.init();
    }
    
    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadImage(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '50px' });
        
        this.images.forEach(img => observer.observe(img));
    }
    
    loadImage(img) {
        img.src = img.dataset.src;
        img.classList.add('loaded');
    }
}

// ===== SEARCH FUNCTIONALITY =====
class SiteSearch {
    constructor() {
        this.searchInput = document.getElementById('site-search');
        this.searchResults = document.getElementById('search-results');
        this.init();
    }
    
    init() {
        if (!this.searchInput) return;
        
        this.searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });
        
        this.searchInput.addEventListener('focus', () => {
            this.showSearchResults();
        });
        
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideSearchResults();
            }
        });
    }
    
    handleSearch(query) {
        if (query.length < 2) {
            this.hideSearchResults();
            return;
        }
        
        const results = this.searchContent(query);
        this.displayResults(results);
    }
    
    searchContent(query) {
        const searchableElements = document.querySelectorAll('h1, h2, h3, h4, p');
        const results = [];
        
        searchableElements.forEach(element => {
            const text = element.textContent.toLowerCase();
            if (text.includes(query.toLowerCase())) {
                results.push({
                    title: element.textContent,
                    element: element,
                    section: this.getSection(element)
                });
            }
        });
        
        return results.slice(0, 5); // Limit to 5 results
    }
    
    getSection(element) {
        const section = element.closest('section');
        return section ? section.id : 'unknown';
    }
    
    displayResults(results) {
        if (!this.searchResults) return;
        
        if (results.length === 0) {
            this.searchResults.innerHTML = '<div class="no-results">Tidak ada hasil ditemukan</div>';
        } else {
            this.searchResults.innerHTML = results.map(result => `
                <div class="search-result-item" onclick="this.scrollToElement('${result.section}')">
                    <div class="result-title">${result.title}</div>
                    <div class="result-section">${this.getSectionName(result.section)}</div>
                </div>
            `).join('');
        }
        
        this.showSearchResults();
    }
    
    getSectionName(sectionId) {
        const names = {
            'home': 'Beranda',
            'about': 'Tentang Kami',
            'mascot': 'Maskot',
            'activities': 'Kegiatan',
            'gallery': 'Galeri',
            'achievements': 'Prestasi',
            'news': 'Berita',
            'contact': 'Kontak'
        };
        return names[sectionId] || 'Lainnya';
    }
    
    showSearchResults() {
        if (this.searchResults) {
            this.searchResults.style.display = 'block';
        }
    }
    
    hideSearchResults() {
        if (this.searchResults) {
            this.searchResults.style.display = 'none';
        }
    }
    
    scrollToElement(sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            this.hideSearchResults();
        }
    }
}

// ===== NOTIFICATION SYSTEM =====
class NotificationSystem {
    constructor() {
        this.container = this.createContainer();
    }
    
    createContainer() {
        let container = document.getElementById('notifications');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notifications';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 300px;
            `;
            document.body.appendChild(container);
        }
        return container;
    }
    
    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        notification.style.cssText = `
            background: var(--primary-white);
            border-left: 4px solid var(--${this.getColor(type)});
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            margin-bottom: var(--spacing-md);
            padding: var(--spacing-md);
            animation: slideInRight 0.3s ease;
            display: flex;
            justify-content: space-between;
            align-items: center;
        `;
        
        this.container.appendChild(notification);
        
        // Auto remove
        setTimeout(() => {
            this.remove(notification);
        }, duration);
        
        // Manual close
        notification.querySelector('.notification-close').addEventListener('click', () => {
            this.remove(notification);
        });
    }
    
    getIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
    
    getColor(type) {
        const colors = {
            'success': 'accent-green',
            'error': 'accent-red',
            'warning': 'primary-gold',
            'info': 'primary-brown'
        };
        return colors[type] || 'primary-brown';
    }
    
    remove(notification) {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
}

// ===== INITIALIZE ALL COMPONENTS =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    new FAQAccordion();
    new GalleryFilter();
    new ContactForm();
    new BackToTop();
    new CounterAnimation();
    new NewsLoader();
    new LazyLoader();
    new SiteSearch();
    
    // Initialize global notification system
    window.notifications = new NotificationSystem();
    
    console.log('All components initialized successfully!');
});

// ===== UTILITY FUNCTIONS =====

// Smooth scroll to element
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// Show notification
function showNotification(message, type = 'info') {
    if (window.notifications) {
        window.notifications.show(message, type);
    }
}

// Export for global use
window.SultanScoutComponents = {
    FAQAccordion,
    GalleryFilter,
    ContactForm,
    BackToTop,
    CounterAnimation,
    NewsLoader,
    LazyLoader,
    SiteSearch,
    NotificationSystem,
    scrollToElement,
    showNotification
};