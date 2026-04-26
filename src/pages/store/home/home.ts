import '../../../style.css';
import './home.css';
import { PRODUCTS, getCategories } from '../../../data/data';
import { logout } from '../../../utils/auth';
import type { ICategory } from '../../../types/category';
import type { Product, CartItem } from '../../../types/product';

// --- Elementos del DOM ---
// Quitamos el "as HTMLInputElement" forzado aquí para poder validar si existen
const productsGrid = document.getElementById('products-grid') as HTMLDivElement;
const categoryList = document.getElementById('category-list') as HTMLUListElement;
const searchInput = document.getElementById('search-input') as HTMLInputElement | null;
const logoutBtn = document.getElementById('logoutButton') as HTMLButtonElement | null;

// --- Estado de la App ---
let filteredProducts = [...PRODUCTS];
let activeCategory = 'all';

// --- Funciones de Carrito ---

const getCart = (): CartItem[] => {
    return JSON.parse(localStorage.getItem('cart') || '[]');
};

const addToCart = (productId: number) => {
    const cart = getCart();
    const productToAdd = PRODUCTS.find(p => p.id === productId);

    if (!productToAdd) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.cantidad += 1;
    } else {
        cart.push({ ...productToAdd, cantidad: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCounter();
    alert(`${productToAdd.nombre} agregado al carrito 🛒`);
};

const updateCartCounter = () => {
    const cart = getCart();
    const count = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const counterElement = document.getElementById('cart-count');
    if (counterElement) {
        counterElement.textContent = count.toString();
    }
};

// --- Funciones de Renderizado ---

const renderProducts = (items = filteredProducts) => {
    if (!productsGrid) return; // Protección por si no hay grilla en la página
    productsGrid.innerHTML = '';

    if (items.length === 0) {
        productsGrid.innerHTML = `<p class="no-results">No se encontraron productos.</p>`;
        return;
    }

    items.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="/${product.imagen}" alt="${product.nombre}" class="product-image">
            <div class="product-info">
                <h4>${product.nombre}</h4>
                <p class="product-desc">${product.descripcion}</p>
                <p class="product-price">$${product.precio.toLocaleString('es-AR')}</p>
                <button 
                    class="btn-add" 
                    ${product.stock === 0 ? 'disabled' : ''}
                    data-id="${product.id}"
                >
                    ${product.stock === 0 ? 'Sin Stock' : 'Agregar 🛒'}
                </button>
            </div>
        `;
        productsGrid.appendChild(card);
    });
};

const renderCategories = () => {
    if (!categoryList) return; // Protección
    const categories = getCategories();
    categoryList.innerHTML = '<li class="category-item active" data-category="all">Todas</li>';
    
    categories.forEach((cat: ICategory) => {
        const li = document.createElement('li');
        li.className = 'category-item';
        li.textContent = cat.nombre;
        li.dataset.category = cat.nombre;
        
        li.addEventListener('click', () => {
            document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));
            li.classList.add('active');
            activeCategory = cat.nombre;
            applyFilters();
        });
        categoryList.appendChild(li);
    });

    const allItem = categoryList.querySelector('[data-category="all"]');
    allItem?.addEventListener('click', () => {
        document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));
        allItem.classList.add('active');
        activeCategory = 'all';
        applyFilters();
    });
};

// --- Lógica de Filtros ---

const applyFilters = () => {
    // Solo ejecutamos si existe el input de búsqueda
    const searchText = searchInput ? searchInput.value.toLowerCase().trim() : '';

    filteredProducts = PRODUCTS.filter((product: Product) => {
        const matchesName = product.nombre.toLowerCase().includes(searchText);
        const matchesCategory = activeCategory === 'all' || 
            product.categorias.some((c: ICategory) => c.nombre === activeCategory);
        return matchesName && matchesCategory;
    });

    renderProducts();
};

// --- Inicialización y Eventos ---

document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    renderCategories();
    updateCartCounter();

    // El evento de clic en la grilla solo si la grilla existe
    productsGrid?.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.classList.contains('btn-add')) {
            const id = Number(target.dataset.id);
            addToCart(id);
        }
    });

    searchInput?.addEventListener('input', applyFilters);

    logoutBtn?.addEventListener('click', () => logout());
});