/* ===== ANIMATION CONTROLLER ===== */

// ===== ANIMATION MANAGER =====
class AnimationManager {
    constructor() {
        this.animations = new Map();
        this.observers = new Map();
        this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.init();
    }
    
    init() {
        this.setupScrollAnimations();
        this.setupHoverAnimations();
        this.setupFloatingAnimations();
        this.setupStaggerAnimations();
        this.setupMorphingAnimations();
        this.setupParallaxAnimations();
    }
    
    // ===== SCROLL ANIMATIONS =====
    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.15,
            rootMargin: '-50px 0px -50px 0px'
        };
        
        const scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.triggerAnimation(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe all animated elements
        const animatedElements = document.querySelectorAll(`
            .fade-in-up, .fade-in-down, .fade-in-left, .fade-in-right,
            .slide-up, .slide-down, .slide-left, .slide-right,
            .zoom-in, .zoom-out, .rotate-in, .flip-in-x, .flip-in-y,
            .scroll-animate, .stagger-animate
        `);
        
        animatedElements.forEach(element => {
            element.style.opacity = '0';
            element.style.transform = this.getInitialTransform(element);
            scrollObserver.observe(element);
        });
        
        this.observers.set('scroll', scrollObserver);
    }
    
    getInitialTransform(element) {
        const classes = element.className;
        
        if (classes.includes('fade-in-up') || classes.includes('slide-up')) {
            return 'translateY(30px)';
        }
        if (classes.includes('fade-in-down') || classes.includes('slide-down')) {
            return 'translateY(-30px)';
        }
        if (classes.includes('fade-in-left') || classes.includes('slide-left')) {
            return 'translateX(-30px)';
        }
        if (classes.includes('fade-in-right') || classes.includes('slide-right')) {
            return 'translateX(30px)';
        }
        if (classes.includes('zoom-in')) {
            return 'scale(0.8)';
        }
        if (classes.includes('zoom-out')) {
            return 'scale(1.2)';
        }
        if (classes.includes('rotate-in')) {
            return 'rotate(-180deg)';
        }
        if (classes.includes('flip-in-x')) {
            return 'perspective(400px) rotateX(90deg)';
        }
        if (classes.includes('flip-in-y')) {
            return 'perspective(400px) rotateY(90deg)';
        }
        
        return 'translateY(20px)';
    }
    
    triggerAnimation(element) {
        if (this.isReducedMotion) {
            element.style.opacity = '1';
            element.style.transform = 'none';
            return;
        }
        
        element.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        element.style.opacity = '1';
        element.style.transform = 'none';
        
        // Add animate class for CSS animations
        element.classList.add('animate');
        
        // Trigger stagger animations for children
        this.handleStaggerAnimation(element);
    }
    
    // ===== STAGGER ANIMATIONS =====
    setupStaggerAnimations() {
        const staggerContainers = document.querySelectorAll('[data-stagger]');
        
        staggerContainers.forEach(container => {
            const children = container.children;
            const delay = parseInt(container.getAttribute('data-stagger')) || 100;
            
            Array.from(children).forEach((child, index) => {
                child.style.animationDelay = `${index * delay}ms`;
            });
        });
    }
    
    handleStaggerAnimation(element) {
        const staggerChildren = element.querySelectorAll('.stagger-animate');
        
        staggerChildren.forEach((child, index) => {
            setTimeout(() => {
                child.classList.add('animate');
                child.style.opacity = '1';
                child.style.transform = 'none';
            }, index * 100);
        });
    }
    
    // ===== HOVER ANIMATIONS =====
    setupHoverAnimations() {
        const hoverElements = document.querySelectorAll(`
            .hover-float, .hover-pulse, .hover-bounce, .hover-shake,
            .hover-glow, .hover-rubber-band, .hover-jello, .hover-heartbeat,
            .hover-lift, .hover-scale
        `);
        
        hoverElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.addHoverEffect(element);
            });
            
            element.addEventListener('mouseleave', () => {
                this.removeHoverEffect(element);
            });
        });
    }
    
    addHoverEffect(element) {
        if (this.isReducedMotion) return;
        
        const classes = element.className;
        
        if (classes.includes('hover-lift')) {
            element.style.transform = 'translateY(-5px)';
            element.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.15)';
        }
        
        if (classes.includes('hover-scale')) {
            element.style.transform = 'scale(1.05)';
        }
    }
    
    removeHoverEffect(element) {
        if (this.isReducedMotion) return;
        
        element.style.transform = '';
        element.style.boxShadow = '';
    }
    
    // ===== FLOATING ANIMATIONS =====
    setupFloatingAnimations() {
        const floatingElements = document.querySelectorAll('.floating');
        
        floatingElements.forEach((element, index) => {
            if (this.isReducedMotion) return;
            
            // Add random delay for more natural movement
            const delay = index * 0.5 + Math.random() * 2;
            element.style.animationDelay = `${delay}s`;
            
            // Vary floating distance slightly
            const distance = 10 + Math.random() * 5;
            element.style.setProperty('--float-distance', `${distance}px`);
        });
    }
    
    // ===== MORPHING ANIMATIONS =====
    setupMorphingAnimations() {
        const morphElements = document.querySelectorAll('.morph-shape');
        
        morphElements.forEach(element => {
            if (this.isReducedMotion) return;
            
            // Add random animation timing
            const duration = 3 + Math.random() * 2;
            element.style.animationDuration = `${duration}s`;
        });
    }
    
    // ===== PARALLAX ANIMATIONS =====
    setupParallaxAnimations() {
        if (this.isReducedMotion) return;
        
        const parallaxElements = document.querySelectorAll('.parallax');
        
        const handleParallax = this.throttle(() => {
            const scrolled = window.scrollY;
            
            parallaxElements.forEach(element => {
                const speed = parseFloat(element.getAttribute('data-speed')) || 0.5;
                const yPos = -(scrolled * speed);
                element.style.transform = `translate3d(0, ${yPos}px, 0)`;
            });
        }, 16);
        
        window.addEventListener('scroll', handleParallax);
    }
    
    // ===== TYPING ANIMATION =====
    createTypingAnimation(element, text, options = {}) {
        const {
            speed = 100,
            delay = 0,
            cursor = true,
            cursorChar = '|',
            loop = false
        } = options;
        
        if (this.isReducedMotion) {
            element.textContent = text;
            return;
        }
        
        element.textContent = '';
        
        if (cursor) {
            element.style.borderRight = `3px solid ${cursorChar === '|' ? 'var(--primary-gold)' : 'currentColor'}`;
        }
        
        let index = 0;
        
        const type = () => {
            if (index < text.length) {
                element.textContent += text.charAt(index);
                index++;
                setTimeout(type, speed);
            } else if (loop) {
                setTimeout(() => {
                    element.textContent = '';
                    index = 0;
                    type();
                }, delay);
            } else if (cursor) {
                this.startCursorBlink(element);
            }
        };
        
        setTimeout(type, delay);
    }
    
    startCursorBlink(element) {
        setInterval(() => {
            element.style.borderColor = 
                element.style.borderColor === 'transparent' 
                    ? 'var(--primary-gold)' 
                    : 'transparent';
        }, 500);
    }
    
    // ===== COUNTER ANIMATION =====
    animateCounter(element, options = {}) {
        const {
            target = parseInt(element.getAttribute('data-target')) || 100,
            duration = 2000,
            suffix = element.getAttribute('data-suffix') || '',
            prefix = element.getAttribute('data-prefix') || ''
        } = options;
        
        if (this.isReducedMotion) {
            element.textContent = prefix + target + suffix;
            return;
        }
        
        const increment = target / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            const value = Math.floor(current);
            element.textContent = prefix + value + suffix;
            
            if (current >= target) {
                element.textContent = prefix + target + suffix;
                clearInterval(timer);
                element.classList.add('counter-complete');
            }
        }, 16);
    }
    
    // ===== SCROLL REVEAL =====
    revealOnScroll(selector, options = {}) {
        const elements = document.querySelectorAll(selector);
        
        const observerOptions = {
            threshold: options.threshold || 0.1,
            rootMargin: options.rootMargin || '0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    if (options.once !== false) {
                        observer.unobserve(entry.target);
                    }
                }
            });
        }, observerOptions);
        
        elements.forEach(element => {
            element.classList.add('reveal-element');
            observer.observe(element);
        });
    }
    
    // ===== PARTICLE ANIMATION =====
    createParticles(container, options = {}) {
        const {
            count = 50,
            colors = ['#FFD700', '#8B4513', '#228B22'],
            size = { min: 2, max: 6 },
            speed = { min: 0.5, max: 2 },
            opacity = { min: 0.3, max: 0.8 }
        } = options;
        
        if (this.isReducedMotion) return;
        
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const particleSize = Math.random() * (size.max - size.min) + size.min;
            const particleSpeed = Math.random() * (speed.max - speed.min) + speed.min;
            const particleOpacity = Math.random() * (opacity.max - opacity.min) + opacity.min;
            const particleColor = colors[Math.floor(Math.random() * colors.length)];
            
            particle.style.cssText = `
                position: absolute;
                width: ${particleSize}px;
                height: ${particleSize}px;
                background: ${particleColor};
                border-radius: 50%;
                opacity: ${particleOpacity};
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${3 + Math.random() * 2}s ease-in-out infinite;
                animation-delay: ${Math.random() * 2}s;
                pointer-events: none;
            `;
            
            container.appendChild(particle);
        }
    }
    
    // ===== UTILITY FUNCTIONS =====
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }
    
    // ===== CLEANUP =====
    destroy() {
        this.observers.forEach(observer => {
            observer.disconnect();
        });
        this.animations.clear();
        this.observers.clear();
    }
}

// ===== ADVANCED ANIMATION EFFECTS =====

// Ripple Effect
function createRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.4);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    `;
    
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Magnetic Effect
function createMagneticEffect(element, strength = 0.3) {
    element.addEventListener('mousemove', (e) => {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        element.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    
    element.addEventListener('mouseleave', () => {
        element.style.transform = '';
    });
}

// Tilt Effect
function createTiltEffect(element, maxTilt = 15) {
    element.addEventListener('mousemove', (e) => {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / centerY * maxTilt;
        const rotateY = (centerX - x) / centerX * maxTilt;
        
        element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    
    element.addEventListener('mouseleave', () => {
        element.style.transform = '';
    });
}

// Glow Effect
function createGlowEffect(element, color = 'var(--primary-gold)') {
    element.addEventListener('mouseenter', () => {
        element.style.boxShadow = `0 0 20px ${color}, 0 0 40px ${color}, 0 0 60px ${color}`;
    });
    
    element.addEventListener('mouseleave', () => {
        element.style.boxShadow = '';
    });
}

// ===== INITIALIZE ANIMATION MANAGER =====
let animationManager;

document.addEventListener('DOMContentLoaded', () => {
    animationManager = new AnimationManager();
    
    // Add ripple effect to buttons
    document.querySelectorAll('.ripple').forEach(element => {
        element.addEventListener('click', (e) => {
            createRippleEffect(element, e);
        });
    });
    
    // Add magnetic effect to cards
    document.querySelectorAll('.benefit-card, .mascot-card').forEach(element => {
        createMagneticEffect(element, 0.1);
    });
    
    // Add tilt effect to mascot images
    document.querySelectorAll('.mascot img').forEach(element => {
        createTiltEffect(element, 10);
    });
    
    // Add glow effect to buttons
    document.querySelectorAll('.btn-primary').forEach(element => {
        createGlowEffect(element);
    });
});

// ===== CSS ANIMATIONS IN JS =====
const dynamicStyles = `
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .particle {
        z-index: -1;
    }
    
    .reveal-element {
        opacity: 0;
        transform: translateY(50px);
        transition: opacity 0.8s ease, transform 0.8s ease;
    }
    
    .reveal-element.revealed {
        opacity: 1;
        transform: translateY(0);
    }
`;

// Inject dynamic styles
const styleSheet = document.createElement('style');
styleSheet.textContent = dynamicStyles;
document.head.appendChild(styleSheet);

// ===== EXPORT FOR GLOBAL USE =====
window.AnimationManager = AnimationManager;
window.createRippleEffect = createRippleEffect;
window.createMagneticEffect = createMagneticEffect;
window.createTiltEffect = createTiltEffect;
window.createGlowEffect = createGlowEffect;