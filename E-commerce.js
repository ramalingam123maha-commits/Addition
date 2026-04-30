// E-commerce JavaScript file
// This file contains JavaScript functionality for the E-commerce website

// Wait for the DOM to be fully loaded before executing scripts
document.addEventListener('DOMContentLoaded', function() {
    console.log('E-commerce JavaScript loaded');
    
    // Initialize components
    initializeCarousel();
    setupProductFilters();
    setupAddToCartButtons();
    setupCheckoutProcess();
});

// Product carousel functionality
function initializeCarousel() {
    const carousel = document.querySelector('.product-carousel');
    if (!carousel) return;
    
    // Carousel implementation would go here
    console.log('Carousel initialized');
}

// Product filtering system
function setupProductFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productItems = document.querySelectorAll('.product-item');
    
    if (!filterButtons.length) return;
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filterValue = this.getAttribute('data-filter');
            
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to current button
            this.classList.add('active');
            
            // Filter products
            productItems.forEach(item => {
                const categories = item.getAttribute('data-category').split(' ');
                
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

// Shopping cart functionality
let cart = [];

function setupAddToCartButtons() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            const productName = this.getAttribute('data-product-name');
            const productPrice = parseFloat(this.getAttribute('data-product-price'));
            
            addItemToCart(productId, productName, productPrice);
            updateCartUI();
            
            // Show notification
            showNotification(`${productName} added to cart!`);
        });
    });
}

function addItemToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    // Save cart to local storage
    localStorage.setItem('shoppingCart', JSON.stringify(cart));
}

function updateCartUI() {
    const cartItemCount = document.querySelector('.cart-count');
    const cartItems = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.cart-total');
    
    if (cartItemCount) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartItemCount.textContent = totalItems;
    }
    
    if (cartItems) {
        cartItems.innerHTML = '';
        
        cart.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.classList.add('cart-item');
            itemElement.innerHTML = `
                <span class="item-name">${item.name}</span>
                <span class="item-quantity">${item.quantity}</span>
                <span class="item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                <button class="remove-item" data-id="${item.id}">Remove</button>
            `;
            cartItems.appendChild(itemElement);
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                removeItemFromCart(id);
                updateCartUI();
            });
        });
    }
    
    if (cartTotal) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = `$${total.toFixed(2)}`;
    }
}

function removeItemFromCart(id) {
    const itemIndex = cart.findIndex(item => item.id === id);
    
    if (itemIndex > -1) {
        if (cart[itemIndex].quantity > 1) {
            cart[itemIndex].quantity -= 1;
        } else {
            cart.splice(itemIndex, 1);
        }
        
        // Update local storage
        localStorage.setItem('shoppingCart', JSON.stringify(cart));
    }
}

// Checkout process
function setupCheckoutProcess() {
    const checkoutButton = document.querySelector('.checkout-button');
    
    if (!checkoutButton) return;
    
    checkoutButton.addEventListener('click', function() {
        if (cart.length === 0) {
            showNotification('Your cart is empty!', 'error');
            return;
        }
        
        // Show checkout form
        const checkoutForm = document.querySelector('.checkout-form');
        if (checkoutForm) {
            checkoutForm.style.display = 'block';
        }
    });
    
    // Form submission
    const checkoutForm = document.querySelector('.checkout-form form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Collect form data
            const formData = new FormData(this);
            const orderData = {
                customer: {
                    name: formData.get('name'),
                    email: formData.get('email'),
                    address: formData.get('address')
                },
                items: cart,
                total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
            };
            
            // In a real application, you would send this data to a server
            console.log('Order submitted:', orderData);
            
            // Clear cart
            cart = [];
            localStorage.removeItem('shoppingCart');
            updateCartUI();
            
            // Show confirmation
            showNotification('Order submitted successfully!', 'success');
            
            // Hide checkout form
            checkoutForm.parentElement.style.display = 'none';
            
            // Show order confirmation
            const confirmationSection = document.querySelector('.order-confirmation');
            if (confirmationSection) {
                confirmationSection.style.display = 'block';
                const orderDetails = confirmationSection.querySelector('.order-details');
                if (orderDetails) {
                    orderDetails.innerHTML = `
                        <h3>Thank you for your order, ${orderData.customer.name}!</h3>
                        <p>Order confirmation has been sent to ${orderData.customer.email}</p>
                        <p>Total: $${orderData.total.toFixed(2)}</p>
                    `;
                }
            }
        });
    }
}

// Utility function for displaying notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.classList.add('notification', `notification-${type}`);
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
}

// Load cart from local storage on page load
window.addEventListener('load', function() {
    const savedCart = localStorage.getItem('shoppingCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
});