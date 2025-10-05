// Portfolio Website JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // PWA: Register Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            navigator.serviceWorker.register('/service-worker.js').catch(function(err){
                console.error('SW registration failed:', err);
            });
        });
    }

    // PWA: Handle beforeinstallprompt for install button (if needed)
    let deferredPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        // Optionally show an install UI element
        const installBtn = document.querySelector('#installPWA');
        if (installBtn) {
            installBtn.style.display = 'inline-block';
            installBtn.addEventListener('click', async () => {
                installBtn.disabled = true;
                try {
                    if (deferredPrompt) {
                        deferredPrompt.prompt();
                        const { outcome } = await deferredPrompt.userChoice;
                        console.log('User install choice:', outcome);
                    }
                } finally {
                    deferredPrompt = null;
                    installBtn.style.display = 'none';
                }
            });
        }
    });
    // Initialize EmailJS (optional - untuk mengirim email sungguhan)
    // emailjs.init("YOUR_PUBLIC_KEY"); // Uncomment dan ganti dengan public key EmailJS Anda
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');
        });
    });

    // Real-time form validation
    const contactForm = document.querySelector('#contactForm');
    if (contactForm) {
        // Add real-time validation
        const inputs = contactForm.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
        
        // Form submission handling
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const category = formData.get('category');
            const message = formData.get('message');
            const replyPreference = formData.get('reply_preference');
            
            // Validate all fields
            const inputs = this.querySelectorAll('input, textarea, select');
            let isFormValid = true;
            
            inputs.forEach(input => {
                if (!validateField(input)) {
                    isFormValid = false;
                }
            });
            
            if (!isFormValid) {
                showNotification('Mohon perbaiki error pada form sebelum mengirim!', 'error');
                return;
            }
            
            // Show loading state
            const submitBtn = this.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Mengirim...';
            submitBtn.disabled = true;
            
            // Prepare email template parameters
            const templateParams = {
                from_name: name,
                from_email: email,
                category: category,
                message: message,
                reply_preference: replyPreference === 'ya' ? 'Ya' : 'Tidak',
                to_email: 'saskiaalifah2006@gmail.com'
            };
            
            // Check if EmailJS is configured
            if (false) { // Set to true after setting up EmailJS
                // Send email using EmailJS
                emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams)
                    .then(function(response) {
                        console.log('Email sent successfully!', response.status, response.text);
                        
                        // Show success message
                        showNotification(`Terima kasih ${name}! Pesan Anda telah berhasil dikirim ke email saya.`, 'success');
                        
                        // Reset form after successful submission
                        contactForm.reset();
                        document.querySelector('input[name="reply_preference"][value="ya"]').checked = true;
                        
                    }, function(error) {
                        console.error('Email sending failed:', error);
                        
                        // Show error message
                        showNotification('Maaf, terjadi kesalahan saat mengirim pesan. Silakan coba lagi.', 'error');
                    })
                    .finally(function() {
                        // Reset button state
                        submitBtn.textContent = originalText;
                        submitBtn.disabled = false;
                    });
            } else {
                // Fallback: Show confirmation without sending email
                setTimeout(() => {
                    showNotification(`Terima kasih ${name}! Pesan Anda telah diterima.`, 'success');
                    
                    // Reset form
                    contactForm.reset();
                    document.querySelector('input[name="reply_preference"][value="ya"]').checked = true;
                    
                    // Reset button state
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }, 1000);
            }
        });
    }

    // Button click animations
    const buttons = document.querySelectorAll('.cta-button, .submit-btn, .social-link');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    // Social media links functionality
    const socialLinks = document.querySelectorAll('.social-link');
    
    socialLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href !== '#') {
                // Open in new tab
                window.open(href, '_blank');
            }
        });
    });

    // Contact info links functionality
    const contactLinks = document.querySelectorAll('.contact-details a');
    
    contactLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('mailto:') || href.startsWith('tel:')) {
                // These will work natively
                return;
            }
        });
    });

    // Add hover effects to feature cards
    const featureCards = document.querySelectorAll('.feature-card');
    
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Add scroll effect to navbar
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.background = 'linear-gradient(135deg, rgba(232, 180, 184, 0.95) 0%, rgba(212, 165, 169, 0.95) 100%)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.background = 'linear-gradient(135deg, #e8b4b8 0%, #d4a5a9 100%)';
            navbar.style.backdropFilter = 'none';
        }
    });
});

// Field validation function
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.getAttribute('name');
    let isValid = true;
    let errorMessage = '';
    
    // Clear previous error
    clearFieldError(field);
    
    // Check if required field is empty
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'Field ini wajib diisi';
    }
    
    // Email validation
    if (fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = 'Format email tidak valid';
        }
    }
    
    // Name validation (minimum 2 characters)
    if (fieldName === 'name' && value && value.length < 2) {
        isValid = false;
        errorMessage = 'Nama terlalu pendek';
    }
    
    // Message validation (minimum 5 characters)
    if (fieldName === 'message' && value && value.length < 5) {
        isValid = false;
        errorMessage = 'Pesan terlalu pendek';
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    } else if (value) {
        // Add success state for valid fields
        field.classList.add('success');
        setTimeout(() => {
            field.classList.remove('success');
        }, 2000);
    }
    
    return isValid;
}

// Show field error
function showFieldError(field, message) {
    field.classList.add('error');
    
    // Create error message element
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    
    // Insert after the field
    field.parentNode.insertBefore(errorElement, field.nextSibling);
}

// Clear field error
function clearFieldError(field) {
    field.classList.remove('error');
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

// Notification function
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    let backgroundColor;
    if (type === 'success') {
        backgroundColor = 'linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%)';
    } else if (type === 'error') {
        backgroundColor = 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)';
    } else {
        backgroundColor = 'linear-gradient(135deg, #e8b4b8 0%, #d4a5a9 100%)';
    }
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: 500;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    // Add animation keyframes
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add loading animation
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease-in-out';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});
