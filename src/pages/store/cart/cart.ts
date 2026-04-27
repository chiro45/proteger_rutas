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

/**
 * Obtiene los productos del localStorage
 */
const getCart = (): CartItem[] => JSON.parse(localStorage.getItem('cart') || '[]');

/**
 * Guarda el estado actual y dispara la actualización total de la vista
 */
const saveCart = (cart: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart(); 
};

/**
 * Actualiza el contador numérico del header
 */
const updateCartCounter = (cart: CartItem[]) => {
    const count = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const counterElement = document.getElementById('cart-count');
    if (counterElement) {
        counterElement.textContent = count.toString();
    }
};

/**
 * Incrementa o decrementa la cantidad de un producto
 */
const updateQuantity = (id: number, delta: number) => {
    let cart = getCart();
    const itemIndex = cart.findIndex(item => item.id === id);

    if (itemIndex !== -1) {
        cart[itemIndex].cantidad += delta;
        // Si la cantidad es 0 o menor, eliminamos el producto
        if (cart[itemIndex].cantidad <= 0) {
            cart = cart.filter(item => item.id !== id);
        }
        saveCart(cart);
    }
};

/**
 * Elimina un producto del carrito sin importar la cantidad
 */
const removeFromCart = (id: number) => {
    let cart = getCart();
    cart = cart.filter(item => item.id !== id);
    saveCart(cart);
};

/**
 * Función Maestra: Renderiza la lista, el total y el contador
 */
const renderCart = () => {
    const cart = getCart();
    
    // Sincronizamos el contador del header siempre
    updateCartCounter(cart);

    // El botón de checkout permanece deshabilitado según consigna
    if (btnCheckout) btnCheckout.disabled = true;

    if (cartItemsContainer) cartItemsContainer.innerHTML = '';

    // Manejo de estado vacío
    if (cart.length === 0) {
        emptyMsg?.classList.remove('hidden');
        if (btnClearCart) btnClearCart.style.display = 'none';
        if (cartTotalElement) cartTotalElement.textContent = '$0';
        return; 
    }

    // Si hay productos, mostramos los controles necesarios
    emptyMsg?.classList.add('hidden'); 
    if (btnClearCart) btnClearCart.style.display = 'block';

    let total = 0;
    cart.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item';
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

    // Delegación de eventos para optimizar rendimiento
    cartItemsContainer?.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const id = Number(target.dataset.id);

        if (target.classList.contains('btn-minus') || target.classList.contains('btn-plus')) {
            const delta = target.classList.contains('btn-plus') ? 1 : -1;
            updateQuantity(id, delta);
        } 
        else if (target.classList.contains('btn-remove-text')) {
            removeFromCart(id);
        }
    });

    logoutBtn?.addEventListener('click', () => logout());
    
    btnClearCart?.addEventListener('click', () => {
            localStorage.removeItem('cart');
            renderCart();
    });
});