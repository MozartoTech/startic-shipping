/*
 Form Handler for PHP Integration
Enhanced JavaScript to handle form submissions with PHP backend
*/

document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formMessages = document.getElementById('form-messages');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Disable submit button to prevent double submissions
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
            
            // Hide any previous messages
            formMessages.style.display = 'none';
            
            // Get form data
            const formData = new FormData(contactForm);
            
            // Create shipping-themed loading states
            const loadingStates = [
                'Processing Quote...',
                'Calculating Routes...',
                'Checking Availability...',
                'Finalizing Details...'
            ];
            
            let currentState = 0;
            submitBtn.style.background = 'linear-gradient(135deg, #94a3b8, #64748b)';
            
            const loadingInterval = setInterval(() => {
                submitBtn.textContent = loadingStates[currentState];
                currentState = (currentState + 1) % loadingStates.length;
            }, 500);
            
            // Send form data to PHP script
            fetch('send_quote.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                clearInterval(loadingInterval);
                
                if (data.success) {
                    // Success
                    formMessages.textContent = data.message;
                    formMessages.className = 'success';
                    formMessages.style.display = 'block';
                    
                    // Update button to show success
                    submitBtn.textContent = 'Quote Sent! 📦✈️';
                    submitBtn.style.background = 'linear-gradient(135deg, #16a34a, #15803d)';
                    submitBtn.style.transform = 'scale(1.05)';
                    submitBtn.style.boxShadow = '0 0 20px rgba(22, 163, 74, 0.5)';
                    
                    // Create floating shipping icons
                    createFloatingIcons();
                    
                    // Reset form after delay
                    setTimeout(() => {
                        contactForm.reset();
                        resetSubmitButton();
                        formMessages.style.display = 'none';
                    }, 5000);
                    
                } else {
                    // Error
                    formMessages.textContent = data.message;
                    formMessages.className = 'error';
                    formMessages.style.display = 'block';
                    
                    resetSubmitButton();
                }
            })
            .catch(error => {
                clearInterval(loadingInterval);
                console.error('Error:', error);
                
                formMessages.textContent = 'Sorry, there was an error sending your request. Please try again later.';
                formMessages.className = 'error';
                formMessages.style.display = 'block';
                
                resetSubmitButton();
            });
        });
    }
    
    function resetSubmitButton() {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Get Instant Quote';
        submitBtn.style.background = '';
        submitBtn.style.transform = '';
        submitBtn.style.boxShadow = '';
    }
    
    function createFloatingIcons() {
        const icons = ['📦', '🚚', '✈️', '🚢', '📋'];
        const submitBtnRect = submitBtn.getBoundingClientRect();
        
        icons.forEach((icon, index) => {
            const iconElement = document.createElement('div');
            iconElement.textContent = icon;
            iconElement.style.cssText = `
                position: fixed;
                left: ${submitBtnRect.left + submitBtnRect.width / 2}px;
                top: ${submitBtnRect.top + submitBtnRect.height / 2}px;
                font-size: 1.5rem;
                pointer-events: none;
                z-index: 9999;
                animation: floatAway 2s ease-out forwards;
                animation-delay: ${index * 0.2}s;
            `;
            
            document.body.appendChild(iconElement);
            
            setTimeout(() => {
                if (iconElement.parentNode) {
                    iconElement.remove();
                }
            }, 2500);
        });
    }
    
    // Add float away animation for icons
    if (!document.getElementById('float-away-style')) {
        const style = document.createElement('style');
        style.id = 'float-away-style';
        style.textContent = `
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
        document.head.appendChild(style);
    }
});