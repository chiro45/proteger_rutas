import '../../../style.css';
import './cart.css';
import { logout } from '../../../utils/auth';
import type { CartItem } from '../../../types/product';

// --- Elementos del DOM ---
const cartItemsContainer = document.getElementById('cart-items') as HTMLDivElement;
const cartTotalElement = document.getElementById('cart-total') as HTMLSpanElement;
const emptyMsg = document.getElementById('cart-empty-msg') as HTMLDivElement;
const btnCheckout = document.getElementById('btn-checkout') as HTMLButtonElement;
const logoutBtn = document.getElementById('logoutButton') as HTMLButtonElement;
const btnClearCart = document.getElementById('btn-clear-cart') as HTMLButtonElement;

// --- Funciones de Lógica ---
const getCart = (): CartItem[] => JSON.parse(localStorage.getItem('cart') || '[]');

const saveCart = (cart: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    updateCartCounter();
};

const updateCartCounter = () => {
    const cart = getCart();
    const count = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const counterElement = document.getElementById('cart-count');
    if (counterElement) {
        counterElement.textContent = count.toString();
    }
};

const updateQuantity = (id: number, delta: number) => {
    let cart = getCart();
    const itemIndex = cart.findIndex(item => item.id === id);

    if (itemIndex !== -1) {
        cart[itemIndex].cantidad += delta;
        if (cart[itemIndex].cantidad <= 0) {
            cart = cart.filter(item => item.id !== id);
        }
        saveCart(cart);
    }
};

// Función para eliminar el producto completo instantáneamente
const removeFromCart = (id: number) => {
    let cart = getCart();
    cart = cart.filter(item => item.id !== id);
    saveCart(cart);
};

const renderCart = () => {
    const cart = getCart();
    
    // Aseguramos que el botón Finalizar esté deshabilitado
    if (btnCheckout) {
        btnCheckout.disabled = true;
    }

    if (cartItemsContainer) cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        emptyMsg?.classList.remove('hidden');
        if (btnClearCart) btnClearCart.style.display = 'none';
        if (cartTotalElement) cartTotalElement.textContent = '$0';
        return; 
    }

    emptyMsg?.classList.add('hidden'); 
    if (btnClearCart) btnClearCart.style.display = 'block';

    let total = 0;
    cart.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item';
        // Estructura actualizada: Info a la izquierda, Acciones a la derecha
        itemRow.innerHTML = `
            <div class="item-main-info">
                <div class="item-text">
                    <h4>${item.nombre}</h4>
                    <p class="item-category">${item.categorias[0]?.nombre || 'General'}</p>
                    <p class="item-subtotal-info">Subtotal: <strong>$${subtotal.toLocaleString('es-AR')}</strong></p>
                </div>
            </div>
            <div class="item-actions-wrapper">
                <div class="quantity-controls">
                    <button class="btn-qty btn-minus" data-id="${item.id}">-</button>
                    <span>${item.cantidad}</span>
                    <button class="btn-qty btn-plus" data-id="${item.id}">+</button>
                </div>
                <button class="btn-remove-text" data-id="${item.id}">Eliminar</button>
            </div>
        `;
        cartItemsContainer?.appendChild(itemRow);
    });

    if (cartTotalElement) {
        cartTotalElement.textContent = `$${total.toLocaleString('es-AR')}`;
    }
};

// --- Inicialización y Eventos ---
document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    updateCartCounter();

    cartItemsContainer?.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const id = Number(target.dataset.id);

        // Lógica de sumar/restar
        if (target.classList.contains('btn-minus') || target.classList.contains('btn-plus')) {
            const delta = target.classList.contains('btn-plus') ? 1 : -1;
            updateQuantity(id, delta);
        } 
        // Lógica de eliminar (Sin alert por tu pedido de QA)
        else if (target.classList.contains('btn-remove-text')) {
            removeFromCart(id);
        }
    });

    logoutBtn?.addEventListener('click', () => logout());
    
    // El botón Vaciar Carrito sí mantiene el confirm por seguridad global
    btnClearCart?.addEventListener('click', () => {
        if (confirm('¿Estás seguro de que deseas vaciar todo el carrito?')) {
            localStorage.removeItem('cart');
            renderCart();
            updateCartCounter();
        }
    });
});