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

const renderCart = () => {
    const cart = getCart();
    
    // 1. Deshabilitar el botón de checkout (como pediste para esta entrega)
    if (btnCheckout) {
        btnCheckout.disabled = true;
    }

    // 2. Limpieza total de los contenedores antes de renderizar
    if (cartItemsContainer) cartItemsContainer.innerHTML = '';

    // 3. Manejo de visibilidad (CLAVE PARA EL BUG)
    if (cart.length === 0) {
        // Muestra mensaje, oculta resumen y botón vaciar
        emptyMsg?.classList.remove('hidden');
        // Usamos display none directo para asegurar que el botón de vaciar no moleste
        if (btnClearCart) btnClearCart.style.display = 'none';
        if (cartTotalElement) cartTotalElement.textContent = '$0';
        return; 
    }

    // SI HAY ITEMS: Escondemos el mensaje de vacío de forma agresiva
    emptyMsg?.classList.add('hidden'); 
    if (btnClearCart) btnClearCart.style.display = 'block';

    let total = 0;
    cart.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item';
        itemRow.innerHTML = `
            <div class="item-info">
                <h4>${item.nombre}</h4>
                <p>$${item.precio.toLocaleString('es-AR')}</p>
            </div>
            <div class="item-actions">
                <div class="quantity-controls">
                    <button class="btn-qty btn-minus" data-id="${item.id}">-</button>
                    <span>${item.cantidad}</span>
                    <button class="btn-qty btn-plus" data-id="${item.id}">+</button>
                </div>
                <span>Subtotal: <strong>$${subtotal.toLocaleString('es-AR')}</strong></span>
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
        if (target.classList.contains('btn-minus') || target.classList.contains('btn-plus')) {
            const id = Number(target.dataset.id);
            const delta = target.classList.contains('btn-plus') ? 1 : -1;
            updateQuantity(id, delta);
        }
    });

    logoutBtn?.addEventListener('click', () => logout());
    
    btnClearCart?.addEventListener('click', () => {
        if (confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
            localStorage.removeItem('cart');
            renderCart();
            updateCartCounter();
        }
    });
});