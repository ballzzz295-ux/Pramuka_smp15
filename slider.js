/* ===== SLIDER & CAROUSEL FUNCTIONALITY ===== */

// ===== SLIDER CLASS =====
class SultanSlider {
    constructor(container, options = {}) {
        this.container = typeof container === 'string' ? document.querySelector(container) : container;
        this.options = {
            autoPlay: options.autoPlay || true,
            autoPlayDelay: options.autoPlayDelay || 5000,
            showDots: options.showDots || true,
            showArrows: options.showArrows || true,
            loop: options.loop || true,
            slidesToShow: options.slidesToShow || 1,
            slidesToScroll: options.slidesToScroll || 1,
            responsive: options.responsive || [],
            fade: options.fade || false,
            pauseOnHover: options.pauseOnHover || true,
            swipe: options.swipe || true,
            ...options
        };
        
        this.currentSlide = 0;
        this.slides = [];
        this.autoPlayTimer = null;
        this.isPlaying = this.options.autoPlay;
        
        this.init();
    }
    
    init() {
        if (!this.container) {
            console.warn('Slider container not found');
            return;
        }
        
        this.setupSlider();
        this.createControls();
        this.addEventListeners();
        this.updateResponsive();
        
        if (this.options.autoPlay) {
            this.startAutoPlay();
        }
    }
    
    setupSlider() {
        this.container.classList.add('sultan-slider');
        
        // Create wrapper if doesn't exist
        let wrapper = this.container.querySelector('.slider-wrapper');
        if (!wrapper) {
            wrapper = document.createElement('div');
            wrapper.className = 'slider-wrapper';
            
            // Move all children to wrapper
            while (this.container.firstChild) {
                wrapper.appendChild(this.container.firstChild);
            }
            
            this.container.appendChild(wrapper);
        }
        
        this.wrapper = wrapper;
        this.slides = Array.from(wrapper.children);
        
        // Setup slides
        this.slides.forEach((slide, index) => {
            slide.classList.add('slider-slide');
            slide.setAttribute('data-slide', index);
            
            if (index === 0) {
                slide.classList.add('active');
            }
        });
        
        this.totalSlides = this.slides.length;
    }
    
    createControls() {
        // Create arrows
        if (this.options.showArrows && this.totalSlides > 1) {
            this.createArrows();
        }
        
        // Create dots
        if (this.options.showDots && this.totalSlides > 1) {
            this.createDots();
        }
        
        // Create play/pause button
        this.createPlayPause();
    }
    
    createArrows() {
        const arrowsContainer = document.createElement('div');
        arrowsContainer.className = 'slider-arrows';
        
        const prevArrow = document.createElement('button');
        prevArrow.className = 'slider-arrow slider-prev';
        prevArrow.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevArrow.setAttribute('aria-label', 'Previous slide');
        
        const nextArrow = document.createElement('button');
        nextArrow.className = 'slider-arrow slider-next';
        nextArrow.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextArrow.setAttribute('aria-label', 'Next slide');
        
        arrowsContainer.appendChild(prevArrow);
        arrowsContainer.appendChild(nextArrow);
        this.container.appendChild(arrowsContainer);
        
        this.prevArrow = prevArrow;
        this.nextArrow = nextArrow;
    }
    
    createDots() {
        const dotsContainer = document.createElement('div');
        dotsContainer.className = 'slider-dots';
        
        for (let i = 0; i < this.totalSlides; i++) {
            const dot = document.createElement('button');
            dot.className = 'slider-dot';
            dot.setAttribute('data-slide', i);
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            
            if (i === 0) {
                dot.classList.add('active');
            }
            
            dotsContainer.appendChild(dot);
        }
        
        this.container.appendChild(dotsContainer);
        this.dots = Array.from(dotsContainer.children);
    }
    
    createPlayPause() {
        if (!this.options.autoPlay) return;
        
        const playPauseBtn = document.createElement('button');
        playPauseBtn.className = 'slider-play-pause';
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        playPauseBtn.setAttribute('aria-label', 'Pause slideshow');
        
        this.container.appendChild(playPauseBtn);
        this.playPauseBtn = playPauseBtn;
    }
    
    addEventListeners() {
        // Arrow navigation
        if (this.prevArrow) {
            this.prevArrow.addEventListener('click', () => this.prevSlide());
        }
        
        if (this.nextArrow) {
            this.nextArrow.addEventListener('click', () => this.nextSlide());
        }
        
        // Dot navigation
        if (this.dots) {
            this.dots.forEach((dot, index) => {
                dot.addEventListener('click', () => this.goToSlide(index));
            });
        }
        
        // Play/pause
        if (this.playPauseBtn) {
            this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }
        
        // Pause on hover
        if (this.options.pauseOnHover) {
            this.container.addEventListener('mouseenter', () => this.pauseAutoPlay());
            this.container.addEventListener('mouseleave', () => this.resumeAutoPlay());
        }
        
        // Keyboard navigation
        this.container.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowLeft':
                    this.prevSlide();
                    break;
                case 'ArrowRight':
                    this.nextSlide();
                    break;
                case ' ':
                    e.preventDefault();
                    this.togglePlayPause();
                    break;
            }
        });
        
        // Touch/Swipe support
        if (this.options.swipe) {
            this.addSwipeSupport();
        }
        
        // Responsive handling
        window.addEventListener('resize', () => this.updateResponsive());
    }
    
    addSwipeSupport() {
        let startX = 0;
        let startY = 0;
        let endX = 0;
        let endY = 0;
        
        this.container.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });
        
        this.container.addEventListener('touchmove', (e) => {
            endX = e.touches[0].clientX;
            endY = e.touches[0].clientY;
        }, { passive: true });
        
        this.container.addEventListener('touchend', () => {
            const deltaX = startX - endX;
            const deltaY = startY - endY;
            
            // Only trigger if horizontal swipe is greater than vertical
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (Math.abs(deltaX) > 50) {
                    if (deltaX > 0) {
                        this.nextSlide();
                    } else {
                        this.prevSlide();
                    }
                }
            }
        }, { passive: true });
    }
    
    updateResponsive() {
        if (this.options.responsive.length === 0) return;
        
        const width = window.innerWidth;
        let newOptions = { ...this.options };
        
        this.options.responsive.forEach(breakpoint => {
            if (width <= breakpoint.breakpoint) {
                newOptions = { ...newOptions, ...breakpoint.settings };
            }
        });
        
        // Apply responsive settings
        this.currentOptions = newOptions;
    }
    
    goToSlide(index, direction = 'next') {
        if (index === this.currentSlide) return;
        
        const oldSlide = this.slides[this.currentSlide];
        const newSlide = this.slides[index];
        
        // Update dots
        if (this.dots) {
            this.dots[this.currentSlide].classList.remove('active');
            this.dots[index].classList.add('active');
        }
        
        // Animate transition
        this.animateSlide(oldSlide, newSlide, direction);
        
        this.currentSlide = index;
        
        // Emit custom event
        this.container.dispatchEvent(new CustomEvent('slideChange', {
            detail: { currentSlide: index, totalSlides: this.totalSlides }
        }));
    }
    
    animateSlide(oldSlide, newSlide, direction) {
        if (this.options.fade) {
            this.fadeTransition(oldSlide, newSlide);
        } else {
            this.slideTransition(oldSlide, newSlide, direction);
        }
    }
    
    fadeTransition(oldSlide, newSlide) {
        oldSlide.style.opacity = '0';
        newSlide.style.opacity = '1';
        newSlide.classList.add('active');
        
        setTimeout(() => {
            oldSlide.classList.remove('active');
            oldSlide.style.opacity = '';
            newSlide.style.opacity = '';
        }, 300);
    }
    
    slideTransition(oldSlide, newSlide, direction) {
        const slideWidth = this.container.offsetWidth;
        
        // Set initial positions
        if (direction === 'next') {
            newSlide.style.transform = `translateX(${slideWidth}px)`;
        } else {
            newSlide.style.transform = `translateX(-${slideWidth}px)`;
        }
        
        newSlide.classList.add('active');
        
        // Force reflow
        newSlide.offsetHeight;
        
        // Animate
        oldSlide.style.transition = 'transform 0.5s ease';
        newSlide.style.transition = 'transform 0.5s ease';
        
        if (direction === 'next') {
            oldSlide.style.transform = `translateX(-${slideWidth}px)`;
        } else {
            oldSlide.style.transform = `translateX(${slideWidth}px)`;
        }
        
        newSlide.style.transform = 'translateX(0)';
        
        setTimeout(() => {
            oldSlide.classList.remove('active');
            oldSlide.style.transform = '';
            oldSlide.style.transition = '';
            newSlide.style.transform = '';
            newSlide.style.transition = '';
        }, 500);
    }
    
    nextSlide() {
        let nextIndex = this.currentSlide + 1;
        
        if (nextIndex >= this.totalSlides) {
            nextIndex = this.options.loop ? 0 : this.totalSlides - 1;
        }
        
        this.goToSlide(nextIndex, 'next');
    }
    
    prevSlide() {
        let prevIndex = this.currentSlide - 1;
        
        if (prevIndex < 0) {
            prevIndex = this.options.loop ? this.totalSlides - 1 : 0;
        }
        
        this.goToSlide(prevIndex, 'prev');
    }
    
    startAutoPlay() {
        if (this.autoPlayTimer) return;
        
        this.autoPlayTimer = setInterval(() => {
            this.nextSlide();
        }, this.options.autoPlayDelay);
        
        this.isPlaying = true;
        
        if (this.playPauseBtn) {
            this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
            this.playPauseBtn.setAttribute('aria-label', 'Pause slideshow');
        }
    }
    
    stopAutoPlay() {
        if (this.autoPlayTimer) {
            clearInterval(this.autoPlayTimer);
            this.autoPlayTimer = null;
        }
        
        this.isPlaying = false;
        
        if (this.playPauseBtn) {
            this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            this.playPauseBtn.setAttribute('aria-label', 'Play slideshow');
        }
    }
    
    pauseAutoPlay() {
        if (this.isPlaying) {
            this.stopAutoPlay();
            this.wasPaused = true;
        }
    }
    
    resumeAutoPlay() {
        if (this.wasPaused && this.options.autoPlay) {
            this.startAutoPlay();
            this.wasPaused = false;
        }
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.stopAutoPlay();
        } else {
            this.startAutoPlay();
        }
    }
    
    destroy() {
        if (this.autoPlayTimer) {
            clearInterval(this.autoPlayTimer);
        }
        
        // Remove event listeners
        if (this.prevArrow) this.prevArrow.remove();
        if (this.nextArrow) this.nextArrow.remove();
        if (this.dots) this.dots.forEach(dot => dot.remove());
        if (this.playPauseBtn) this.playPauseBtn.remove();
        
        // Reset slides
        this.slides.forEach(slide => {
            slide.classList.remove('slider-slide', 'active');
            slide.style.transform = '';
            slide.style.transition = '';
            slide.style.opacity = '';
        });
        
        this.container.classList.remove('sultan-slider');
    }
}

// ===== LIGHTBOX SLIDER =====
class LightboxSlider {
    constructor() {
        this.currentIndex = 0;
        this.images = [];
        this.lightbox = null;
        this.init();
    }
    
    init() {
        this.createLightbox();
        this.bindEvents();
    }
    
    createLightbox() {
        this.lightbox = document.createElement('div');
        this.lightbox.className = 'lightbox-slider';
        this.lightbox.innerHTML = `
            <div class="lightbox-backdrop"></div>
            <div class="lightbox-container">
                <button class="lightbox-close" aria-label="Close lightbox">
                    <i class="fas fa-times"></i>
                </button>
                <button class="lightbox-prev" aria-label="Previous image">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <button class="lightbox-next" aria-label="Next image">
                    <i class="fas fa-chevron-right"></i>
                </button>
                <div class="lightbox-content">
                    <img class="lightbox-image" alt="">
                    <div class="lightbox-caption"></div>
                </div>
                <div class="lightbox-counter"></div>
            </div>
        `;
        
        document.body.appendChild(this.lightbox);
        
        // Get elements
        this.backdrop = this.lightbox.querySelector('.lightbox-backdrop');
        this.closeBtn = this.lightbox.querySelector('.lightbox-close');
        this.prevBtn = this.lightbox.querySelector('.lightbox-prev');
        this.nextBtn = this.lightbox.querySelector('.lightbox-next');
        this.image = this.lightbox.querySelector('.lightbox-image');
        this.caption = this.lightbox.querySelector('.lightbox-caption');
        this.counter = this.lightbox.querySelector('.lightbox-counter');
    }
    
    bindEvents() {
        // Close events
        this.closeBtn.addEventListener('click', () => this.close());
        this.backdrop.addEventListener('click', () => this.close());
        
        // Navigation
        this.prevBtn.addEventListener('click', () => this.prev());
        this.nextBtn.addEventListener('click', () => this.next());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!this.lightbox.classList.contains('active')) return;
            
            switch (e.key) {
                case 'Escape':
                    this.close();
                    break;
                case 'ArrowLeft':
                    this.prev();
                    break;
                case 'ArrowRight':
                    this.next();
                    break;
            }
        });
        
        // Gallery images
        document.addEventListener('click', (e) => {
            const galleryItem = e.target.closest('[data-lightbox]');
            if (galleryItem) {
                e.preventDefault();
                this.open(galleryItem);
            }
        });
    }
    
    open(element) {
        const gallery = element.getAttribute('data-lightbox');
        this.images = Array.from(document.querySelectorAll(`[data-lightbox="${gallery}"]`));
        this.currentIndex = this.images.indexOf(element);
        
        this.lightbox.classList.add('active');
        document.body.classList.add('lightbox-open');
        
        this.updateImage();
    }
    
    close() {
        this.lightbox.classList.remove('active');
        document.body.classList.remove('lightbox-open');
    }
    
    prev() {
        this.currentIndex = this.currentIndex > 0 ? this.currentIndex - 1 : this.images.length - 1;
        this.updateImage();
    }
    
    next() {
        this.currentIndex = this.currentIndex < this.images.length - 1 ? this.currentIndex + 1 : 0;
        this.updateImage();
    }
    
    updateImage() {
        const current = this.images[this.currentIndex];
        const img = current.querySelector('img') || current;
        
        this.image.src = img.src || current.href;
        this.image.alt = img.alt || '';
        
        const captionText = img.getAttribute('data-caption') || img.alt || '';
        this.caption.textContent = captionText;
        
        this.counter.textContent = `${this.currentIndex + 1} / ${this.images.length}`;
        
        // Show/hide navigation
        this.prevBtn.style.display = this.images.length > 1 ? 'block' : 'none';
        this.nextBtn.style.display = this.images.length > 1 ? 'block' : 'none';
    }
}

// ===== SLIDER STYLES =====
const sliderStyles = `
    .sultan-slider {
        position: relative;
        overflow: hidden;
        border-radius: var(--radius-lg);
    }
    
    .slider-wrapper {
        position: relative;
        width: 100%;
        height: 100%;
    }
    
    .slider-slide {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .slider-slide.active {
        opacity: 1;
        z-index: 1;
    }
    
    .slider-slide img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .slider-arrows {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 100%;
        display: flex;
        justify-content: space-between;
        padding: 0 20px;
        z-index: 2;
        pointer-events: none;
    }
    
    .slider-arrow {
        background: rgba(0, 0, 0, 0.5);
        color: white;
        border: none;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        pointer-events: all;
    }
    
    .slider-arrow:hover {
        background: rgba(0, 0, 0, 0.8);
        transform: scale(1.1);
    }
    
    .slider-dots {
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 10px;
        z-index: 2;
    }
    
    .slider-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.5);
        background: transparent;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .slider-dot.active,
    .slider-dot:hover {
        background: var(--primary-gold);
        border-color: var(--primary-gold);
    }
    
    .slider-play-pause {
        position: absolute;
        top: 20px;
        right: 20px;
        background: rgba(0, 0, 0, 0.5);
        color: white;
        border: none;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        z-index: 2;
    }
    
    .slider-play-pause:hover {
        background: rgba(0, 0, 0, 0.8);
    }
    
    /* Lightbox Styles */
    .lightbox-slider {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 9999;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s ease, visibility 0.3s ease;
    }
    
    .lightbox-slider.active {
        opacity: 1;
        visibility: visible;
    }
    
    .lightbox-backdrop {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
    }
    
    .lightbox-container {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 50px;
    }
    
    .lightbox-close {
        position: absolute;
        top: 20px;
        right: 20px;
        background: none;
        border: none;
        color: white;
        font-size: 24px;
        cursor: pointer;
        z-index: 3;
    }
    
    .lightbox-prev,
    .lightbox-next {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(255, 255, 255, 0.1);
        color: white;
        border: none;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 18px;
        transition: all 0.3s ease;
    }
    
    .lightbox-prev {
        left: 20px;
    }
    
    .lightbox-next {
        right: 20px;
    }
    
    .lightbox-prev:hover,
    .lightbox-next:hover {
        background: rgba(255, 255, 255, 0.2);
    }
    
    .lightbox-content {
        max-width: 90%;
        max-height: 90%;
        text-align: center;
    }
    
    .lightbox-image {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
    }
    
    .lightbox-caption {
        color: white;
        margin-top: 20px;
        font-size: 16px;
    }
    
    .lightbox-counter {
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        color: white;
        font-size: 14px;
    }
    
    body.lightbox-open {
        overflow: hidden;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
        .slider-arrow {
            width: 40px;
            height: 40px;
        }
        
        .lightbox-container {
            padding: 20px;
        }
        
        .lightbox-prev,
        .lightbox-next {
            width: 50px;
            height: 50px;
        }
    }
`;

// Inject slider styles
const sliderStyleSheet = document.createElement('style');
sliderStyleSheet.textContent = sliderStyles;
document.head.appendChild(sliderStyleSheet);

// ===== INITIALIZE SLIDERS =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize lightbox
    new LightboxSlider();
    
    // Auto-initialize sliders with data attributes
    document.querySelectorAll('[data-slider]').forEach(element => {
        const options = JSON.parse(element.getAttribute('data-slider-options') || '{}');
        new SultanSlider(element, options);
    });
});

// ===== EXPORT FOR GLOBAL USE =====
window.SultanSlider = SultanSlider;
window.LightboxSlider = LightboxSlider;