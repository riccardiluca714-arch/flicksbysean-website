// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Gallery Images - Easy to swap! Just update this array
const galleryImages = [
    { src: '1.jpeg', alt: '' },
    { src: '2.jpg', alt: ' ' },
    { src: '3.jpeg', alt: ' ' },
    { src: '4.jpg', alt: ' ' },
    { src: '5.jpeg', alt: ' ' },
    { src: '6.jpg', alt: ' ' }
];

// Populate gallery from array
function populateGallery() {
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
        galleryGrid.innerHTML = galleryImages.map((img, index) => `
            <div class="gallery-item">
                <img src="${img.src}" alt="${img.alt}">
                <div class="gallery-overlay">
                    <p>${img.alt}</p>
                </div>
            </div>
        `).join('');
    }
}

// Initialize gallery on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', populateGallery);
} else {
    populateGallery();
}

// Update all prices from pricing config
function updatePricesFromConfig() {
    // Update pricing cards
    document.querySelectorAll('.price-toggle-btn').forEach(btn => {
        const packageType = btn.getAttribute('data-package');
        if (packagePrices[packageType] !== undefined) {
            const newPrice = packagePrices[packageType];
            btn.setAttribute('data-price', newPrice);
            btn.querySelector('.toggle-price').textContent = `$${newPrice}`;
        }
    });
    
    // Update select package buttons
    document.querySelectorAll('.select-package-btn').forEach(btn => {
        const packageType = btn.getAttribute('data-package');
        if (packagePrices[packageType] !== undefined) {
            const newPrice = packagePrices[packageType];
            btn.setAttribute('data-price', newPrice);
        }
    });
    
    // Update form dropdown options
    const packageSelect = document.getElementById('package');
    if (packageSelect) {
        const options = packageSelect.querySelectorAll('option');
        options.forEach(option => {
            const packageType = option.value;
            if (packageType && packageType !== 'custom' && packageType !== '') {
                const price = packagePrices[packageType];
                if (price !== undefined) {
                    // Update option text with new price
                    const type = option.getAttribute('data-type');
                    const photos = option.getAttribute('data-photos');
                    const edited = option.getAttribute('data-edited') === 'true';
                    const editedLabel = edited ? 'Edited' : 'Unedited';
                    const typeLabel = type === 'individual' ? 'Individual' : 'Team';
                    option.textContent = `${typeLabel} - ${photos} Photos ${editedLabel} ($${price})`;
                }
            }
        });
    }
}

// Initialize prices from config when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updatePricesFromConfig);
} else {
    updatePricesFromConfig();
}

// Package prices - Generated from pricing-config.js
// This function creates the packagePrices object from PRICING_CONFIG
function generatePackagePrices() {
    const prices = { 'custom': PRICING_CONFIG.custom || 0 };
    
    // Generate prices for individual packages
    Object.keys(PRICING_CONFIG.individual).forEach(photos => {
        prices[`individual-${photos}-unedited`] = PRICING_CONFIG.individual[photos].unedited;
        prices[`individual-${photos}-edited`] = PRICING_CONFIG.individual[photos].edited;
    });
    
    // Generate prices for team packages
    Object.keys(PRICING_CONFIG.team).forEach(photos => {
        prices[`team-${photos}-unedited`] = PRICING_CONFIG.team[photos].unedited;
        prices[`team-${photos}-edited`] = PRICING_CONFIG.team[photos].edited;
    });
    
    return prices;
}

const packagePrices = generatePackagePrices();

let selectedPackage = null;
let selectedPrice = 0;
let selectedEdited = null;

// Pricing tabs functionality
function initPricingTabs() {
    const pricingTabs = document.querySelectorAll('.pricing-tab');
    if (pricingTabs.length === 0) {
        // Tabs not loaded yet, try again
        setTimeout(initPricingTabs, 100);
        return;
    }
    
    pricingTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            
            // Update active tab
            document.querySelectorAll('.pricing-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Update active pricing type
            document.querySelectorAll('.pricing-type').forEach(p => p.classList.remove('active'));
            const targetPricing = document.getElementById(`${type}-pricing`);
            if (targetPricing) {
                targetPricing.classList.add('active');
            }
            
            // Update photo type in form
            const photoTypeSelect = document.getElementById('photo-type');
            if (photoTypeSelect && type !== 'custom') {
                photoTypeSelect.value = type;
                filterPackageOptions(type);
            }
        });
    });
}

// Initialize pricing tabs when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPricingTabs);
} else {
    initPricingTabs();
}

// Photo type selection in form
const photoTypeSelect = document.getElementById('photo-type');
if (photoTypeSelect) {
    photoTypeSelect.addEventListener('change', function() {
        const type = this.value;
        
        if (type === 'custom') {
            const packageSelect = document.getElementById('package');
            packageSelect.value = 'custom';
            updatePrice('custom', 0);
        } else if (type) {
            filterPackageOptions(type);
        }
    });
}

// Filter package options based on photo type
function filterPackageOptions(type) {
    const packageSelect = document.getElementById('package');
    const options = packageSelect.querySelectorAll('option');
    
    options.forEach(option => {
        if (option.value === '' || option.value === 'custom') {
            option.style.display = 'block';
            return;
        }
        
        const optionType = option.getAttribute('data-type');
        if (optionType === type) {
            option.style.display = 'block';
        } else {
            option.style.display = 'none';
        }
    });
    
    // Reset selection if current selection doesn't match type
    const currentValue = packageSelect.value;
    const currentOption = packageSelect.querySelector(`option[value="${currentValue}"]`);
    if (currentOption && currentOption.getAttribute('data-type') !== type && currentValue !== 'custom' && currentValue !== '') {
        packageSelect.value = '';
        updatePrice('', 0);
    }
}

// Price toggle button functionality
function initPriceToggleButtons() {
    const toggleButtons = document.querySelectorAll('.price-toggle-btn');
    if (toggleButtons.length === 0) {
        setTimeout(initPriceToggleButtons, 100);
        return;
    }
    
    toggleButtons.forEach(btn => {
        // Remove any existing listeners by cloning
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        
        newBtn.addEventListener('click', function() {
            // Get parent toggle group
            const toggleGroup = this.closest('.price-toggle-group');
            if (toggleGroup) {
                // Remove active from all buttons in this group
                toggleGroup.querySelectorAll('.price-toggle-btn').forEach(b => b.classList.remove('active'));
                // Add active to clicked button
                this.classList.add('active');
                
                // Update the select package button
                const card = this.closest('.pricing-card');
                const selectBtn = card.querySelector('.select-package-btn');
                if (selectBtn) {
                    const packageType = this.getAttribute('data-package');
                    const price = this.getAttribute('data-price');
                    const type = this.getAttribute('data-type');
                    const photos = this.getAttribute('data-photos');
                    const edited = this.getAttribute('data-edited') === 'true';
                    
                    selectBtn.setAttribute('data-package', packageType);
                    selectBtn.setAttribute('data-price', price);
                    selectBtn.setAttribute('data-type', type);
                    selectBtn.setAttribute('data-photos', photos);
                    selectBtn.setAttribute('data-edited', edited);
                }
            }
        });
    });
}

// Initialize price toggle buttons when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPriceToggleButtons);
} else {
    initPriceToggleButtons();
}

// Package selection from pricing cards (both old and new buttons)
function initPackageButtons() {
    const packageButtons = document.querySelectorAll('.select-package, .select-package-btn');
    if (packageButtons.length === 0) {
        setTimeout(initPackageButtons, 100);
        return;
    }
    
    packageButtons.forEach(button => {
        // Remove any existing listeners by cloning
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
        
        newButton.addEventListener('click', function() {
            const packageType = this.getAttribute('data-package');
            const price = parseInt(this.getAttribute('data-price'));
            const type = this.getAttribute('data-type');
            const photos = this.getAttribute('data-photos');
            const edited = this.getAttribute('data-edited') === 'true';
            
            // Update photo type tab
            document.querySelectorAll('.pricing-tab').forEach(t => t.classList.remove('active'));
            const tab = document.querySelector(`.pricing-tab[data-type="${type}"]`);
            if (tab) tab.classList.add('active');
            
            document.querySelectorAll('.pricing-type').forEach(p => p.classList.remove('active'));
            const pricingSection = document.getElementById(`${type}-pricing`);
            if (pricingSection) pricingSection.classList.add('active');
            
            // Update form
            const photoTypeSelect = document.getElementById('photo-type');
            const packageSelect = document.getElementById('package');
            const editedSelect = document.getElementById('edited-option');
            
            if (photoTypeSelect) photoTypeSelect.value = type;
            if (packageSelect) packageSelect.value = packageType;
            if (editedSelect) editedSelect.value = edited ? 'edited' : 'unedited';
            
            // Update price
            updatePrice(packageType, price, type, photos, edited);
            
            // Scroll to booking form
            const bookSection = document.getElementById('book');
            if (bookSection) {
                bookSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// Initialize package buttons when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPackageButtons);
} else {
    initPackageButtons();
}

// Package selection from dropdown
const packageSelect = document.getElementById('package');
if (packageSelect) {
    packageSelect.addEventListener('change', function() {
        const packageType = this.value;
        const selectedOption = this.options[this.selectedIndex];
        const price = packagePrices[packageType] || 0;
        const type = selectedOption.getAttribute('data-type');
        const photos = selectedOption.getAttribute('data-photos');
        const edited = selectedOption.getAttribute('data-edited') === 'true';
        
        // Update edited option dropdown
        const editedSelect = document.getElementById('edited-option');
        if (editedSelect && packageType !== 'custom') {
            editedSelect.value = edited ? 'edited' : 'unedited';
        }
        
        updatePrice(packageType, price, type, photos, edited);
    });
}

// Edited option selection
const editedSelect = document.getElementById('edited-option');
if (editedSelect) {
    editedSelect.addEventListener('change', function() {
        const editedValue = this.value;
        const currentPackage = packageSelect.value;
        
        if (currentPackage && currentPackage !== 'custom' && editedValue) {
            // Try to find matching package with opposite edited status
            const basePackage = currentPackage.replace('-unedited', '').replace('-edited', '');
            const newPackage = `${basePackage}-${editedValue === 'edited' ? 'edited' : 'unedited'}`;
            
            if (packagePrices[newPackage] !== undefined) {
                packageSelect.value = newPackage;
                const selectedOption = packageSelect.options[packageSelect.selectedIndex];
                const price = packagePrices[newPackage];
                const type = selectedOption.getAttribute('data-type');
                const photos = selectedOption.getAttribute('data-photos');
                updatePrice(newPackage, price, type, photos, editedValue === 'edited');
            }
        }
    });
}

// Update price display and summary
function updatePrice(packageType, price, type = null, photos = null, edited = null) {
    selectedPackage = packageType;
    selectedPrice = price;
    selectedEdited = edited;
    
    const paymentSection = document.getElementById('paymentSection');
    const formSummary = document.getElementById('formSummary');
    
    if (packageType && packageType !== 'custom' && price > 0) {
        // For cash payments, full amount is due on day of event
        // For other methods, 50% deposit
        const paymentMethod = document.getElementById('payment-method')?.value;
        const isCash = paymentMethod === 'cash';
        const deposit = isCash ? 0 : price * 0.5;
        const remaining = isCash ? price : price - deposit;
        
        // Update summary
        const photoTypeLabel = type === 'individual' ? 'Individual' : type === 'team' ? 'Team' : '';
        const editedLabel = edited ? 'Edited' : 'Unedited';
        const packageLabel = photoTypeLabel && photos ? `${photoTypeLabel} - ${photos} Photos (${editedLabel})` : packageType;
        
        document.getElementById('summary-package').textContent = packageLabel;
        document.getElementById('summary-subtotal').textContent = `$${price.toFixed(2)}`;
        
        if (isCash) {
            document.getElementById('summary-deposit').textContent = '$0.00 (Cash on day of event)';
            document.getElementById('summary-remaining').textContent = `$${remaining.toFixed(2)}`;
            document.getElementById('summary-total').textContent = `$${price.toFixed(2)} (Due on event day)`;
        } else {
            document.getElementById('summary-deposit').textContent = `$${deposit.toFixed(2)}`;
            document.getElementById('summary-remaining').textContent = `$${remaining.toFixed(2)}`;
            document.getElementById('summary-total').textContent = `$${deposit.toFixed(2)}`;
        }
        
        // Show payment section and summary
        paymentSection.style.display = 'block';
        formSummary.style.display = 'block';
        
        // Update payment note based on method
        const paymentNote = document.querySelector('.payment-note');
        if (paymentNote) {
            if (isCash) {
                paymentNote.textContent = 'Full payment is due on the day of the event. Cash payment accepted.';
            } else {
                paymentNote.textContent = 'A deposit of 50% is required to secure your booking. The remaining balance is due on the day of the event.';
            }
        }
        
        // Scroll to payment section
        setTimeout(() => {
            paymentSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    } else {
        paymentSection.style.display = 'none';
        formSummary.style.display = 'none';
    }
}

// Update price when payment method changes
const paymentMethodSelect = document.getElementById('payment-method');
if (paymentMethodSelect) {
    paymentMethodSelect.addEventListener('change', function() {
        if (selectedPackage && selectedPackage !== 'custom' && selectedPrice > 0) {
            const packageSelect = document.getElementById('package');
            const selectedOption = packageSelect.options[packageSelect.selectedIndex];
            const type = selectedOption.getAttribute('data-type');
            const photos = selectedOption.getAttribute('data-photos');
            updatePrice(selectedPackage, selectedPrice, type, photos, selectedEdited);
        }
    });
}

// Booking Form Handling
const bookingForm = document.getElementById('bookingForm');
const formSuccess = document.getElementById('formSuccess');

// Sean's work email
const SEAN_WORK_EMAIL = 'Flicksbysean1@gmail.com';

// ===== EmailJS Configuration =====
// To set up EmailJS:
// 1. Go to https://www.emailjs.com/ and create a free account
// 2. Create an Email Service (connect your Gmail account)
// 3. Create an Email Template with the variables below
// 4. Get your Public Key from Account > API Keys
// 5. Replace the values below with your actual IDs

const EMAILJS_SERVICE_ID = 'service_5cadokj'; // Replace with your EmailJS Service ID
const EMAILJS_TEMPLATE_ID = 'template_bs5u7dr'; // Replace with your EmailJS Template ID
const EMAILJS_PUBLIC_KEY = '7WvD64p3ooxsVSfec'; // Replace with your EmailJS Public Key

// Check if EmailJS is configured
const EMAILJS_ENABLED = 
    EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID' &&
    EMAILJS_TEMPLATE_ID !== 'YOUR_TEMPLATE_ID' &&
    EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY';

// Initialize EmailJS if configured
if (EMAILJS_ENABLED && typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
}

bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';
    
    // Get form data
    const formData = new FormData(bookingForm);
    const data = Object.fromEntries(formData);
    
    // Calculate payment details
    const paymentMethod = data['payment-method'];
    const isCash = paymentMethod === 'cash';
    const totalPrice = selectedPrice || 0;
    const deposit = isCash ? 0 : totalPrice * 0.5;
    const remaining = isCash ? totalPrice : totalPrice - deposit;
    const amountDue = isCash ? totalPrice : deposit;
    
    // Get package details
    const packageSelect = document.getElementById('package');
    const selectedOption = packageSelect.options[packageSelect.selectedIndex];
    const photoType = data['photo-type'] === 'individual' ? 'Individual' : data['photo-type'] === 'team' ? 'Team' : 'Custom';
    const editedStatus = data['edited-option'] === 'edited' ? 'Edited' : 'Unedited';
    const photos = selectedOption.getAttribute('data-photos') || 'N/A';
    const packageName = `${photoType} - ${photos} Photos (${editedStatus})`;
    
    // Prepare email content
    const emailSubject = `New Booking Request - ${photoType} - ${data.date || 'TBD'}`;
    const emailBody = 
        `NEW BOOKING REQUEST\n\n` +
        `=== CLIENT INFORMATION ===\n` +
        `Name: ${data.name}\n` +
        `Email: ${data.email}\n` +
        `Phone: ${data.phone || 'N/A'}\n\n` +
        `=== BOOKING DETAILS ===\n` +
        `Photo Type: ${photoType}\n` +
        `Package: ${packageName}\n` +
        `Editing: ${editedStatus}\n` +
        `Service Type: ${data.sport || 'N/A'}\n` +
        `Event Date: ${data.date || 'N/A'}\n` +
        `Location: ${data.location || 'N/A'}\n` +
        `Subject/Group: ${data.team || 'N/A'}\n\n` +
        `=== PAYMENT INFORMATION ===\n` +
        `Total Price: $${totalPrice.toFixed(2)}\n` +
        `Payment Method: ${paymentMethod === 'cash' ? 'Cash (Day of Event)' : paymentMethod}\n` +
        `Deposit: $${deposit.toFixed(2)}\n` +
        `Remaining Balance: $${remaining.toFixed(2)}\n` +
        `Amount Due ${isCash ? 'on Event Day' : 'Now'}: $${amountDue.toFixed(2)}\n\n` +
        `=== ADDITIONAL DETAILS ===\n` +
        `${data.message || 'No additional details provided.'}\n\n` +
        `---\n` +
        `This booking was submitted through the Flicks by Sean website.`;

    // Function to show success message
    const showSuccessMessage = () => {
        // Hide form and show success message
        bookingForm.style.display = 'none';
        formSuccess.style.display = 'block';
        
        // Update success message based on payment method
        const successMessage = formSuccess.querySelector('p');
        if (successMessage) {
            if (isCash) {
                successMessage.textContent = `Thanks for your booking request! Sean will review your details and get back to you soon to confirm your booking and payment. Full payment of $${totalPrice.toFixed(2)} will be due on the day of the event.`;
            } else {
                successMessage.textContent = `Thanks for your booking request! Sean will review your details and get back to you soon to confirm your booking and payment. A deposit of $${deposit.toFixed(2)} will be required to secure your date.`;
            }
        }
        
        // Scroll to success message
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        console.log('Booking submitted:', data);
        console.log('Payment Details:', {
            total: totalPrice,
            deposit: deposit,
            remaining: remaining,
            method: paymentMethod
        });
        
        // Allow user to decide when to make another booking
        const newBookingBtn = document.getElementById('newBookingBtn');
        if (newBookingBtn) {
            newBookingBtn.onclick = () => {
                // Show form again and hide success message
                bookingForm.style.display = 'block';
                formSuccess.style.display = 'none';
                
                // Reset form and state
                bookingForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                const paymentSection = document.getElementById('paymentSection');
                const formSummary = document.getElementById('formSummary');
                if (paymentSection) paymentSection.style.display = 'none';
                if (formSummary) formSummary.style.display = 'none';
                selectedPackage = null;
                selectedPrice = 0;
                selectedEdited = null;
                
                // Scroll back to top of booking form
                document.getElementById('book').scrollIntoView({ behavior: 'smooth', block: 'start' });
            };
        }
    };

    // Try to send email via EmailJS first, fallback to mailto
    setTimeout(() => {
        if (EMAILJS_ENABLED && typeof emailjs !== 'undefined') {
            // Prepare EmailJS template parameters
            const templateParams = {
                to_email: SEAN_WORK_EMAIL,
                to_name: 'Sean',
                from_name: data.name,
                from_email: data.email,
                subject: emailSubject,
                message: emailBody,
                client_name: data.name,
                client_email: data.email,
                client_phone: data.phone || 'N/A',
                photo_type: photoType,
                package_name: packageName,
                editing_status: editedStatus,
                service_type: data.sport || 'N/A',
                event_date: data.date || 'N/A',
                location: data.location || 'N/A',
                subject_group: data.team || 'N/A',
                total_price: `$${totalPrice.toFixed(2)}`,
                payment_method: paymentMethod === 'cash' ? 'Cash (Day of Event)' : paymentMethod,
                deposit: `$${deposit.toFixed(2)}`,
                remaining_balance: `$${remaining.toFixed(2)}`,
                amount_due: `$${amountDue.toFixed(2)}`,
                amount_due_when: isCash ? 'On Event Day' : 'Now',
                additional_details: data.message || 'No additional details provided.'
            };

            // Send email via EmailJS
            emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
                .then(() => {
                    console.log('Email sent successfully via EmailJS to', SEAN_WORK_EMAIL);
                    showSuccessMessage();
                })
                .catch((error) => {
                    console.warn('EmailJS failed, falling back to mailto:', error);
                    // Fallback to mailto
                    const subject = encodeURIComponent(emailSubject);
                    const body = encodeURIComponent(emailBody);
                    window.location.href = `mailto:${SEAN_WORK_EMAIL}?subject=${subject}&body=${body}`;
                    showSuccessMessage();
                });
        } else {
            // EmailJS not configured, use mailto fallback
            console.log('EmailJS not configured, using mailto fallback');
            const subject = encodeURIComponent(emailSubject);
            const body = encodeURIComponent(emailBody);
            window.location.href = `mailto:${SEAN_WORK_EMAIL}?subject=${subject}&body=${body}`;
            showSuccessMessage();
        }
    }, 1500);
});

// Set minimum date to today for date input
const dateInput = document.getElementById('date');
const today = new Date().toISOString().split('T')[0];
dateInput.setAttribute('min', today);