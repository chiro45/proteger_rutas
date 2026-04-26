import '../../../style.css';
import './home.css';
import { PRODUCTS, getCategories } from '../../../data/data';
import { logout } from '../../../utils/auth';
import type { ICategory } from '../../../types/category';
import type { Product, CartItem } from '../../../types/product';

// --- Elementos del DOM ---
const productsGrid = document.getElementById('products-grid') as HTMLDivElement;
const categoryList = document.getElementById('category-list') as HTMLUListElement;
const filterStatus = document.getElementById('filter-status') as HTMLDivElement;
const searchInput = document.getElementById('search-input') as HTMLInputElement | null;
const logoutBtn = document.getElementById('logoutButton') as HTMLButtonElement | null;

// --- Estado de la App ---
let filteredProducts = [...PRODUCTS];
let activeCategory = 'all';

// --- Funciones de Carrito ---
const getCart = (): CartItem[] => {
    return JSON.parse(localStorage.getItem('cart') || '[]');
};

const addToCart = (productId: number, button: HTMLButtonElement) => {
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

    // --- FEEDBACK VISUAL TEMPORAL ---
    
    // 1. Cambiar estado del botón
    const originalContent = button.innerHTML;
    button.classList.add('added');
    button.innerHTML = '✓ Agregado';
    button.disabled = true;

    // 2. Mostrar el Toast Tomato
    const toast = document.getElementById('toast');
    toast?.classList.add('show');

    // 3. Regresar a la normalidad tras 2 segundos
    setTimeout(() => {
        toast?.classList.remove('show');
        
        button.classList.remove('added');
        button.innerHTML = originalContent;
        button.disabled = false;
    }, 2000);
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
    if (!productsGrid) return;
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
    if (!categoryList) return;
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

const applyFilters = () => {
    const searchText = searchInput ? searchInput.value.toLowerCase().trim() : '';
    
    // 1. Filtrar los productos
    filteredProducts = PRODUCTS.filter((product: Product) => {
        const matchesName = product.nombre.toLowerCase().includes(searchText);
        const matchesCategory = activeCategory === 'all' || 
            product.categorias.some((c: ICategory) => c.nombre === activeCategory);
        return matchesName && matchesCategory;
    });

    // 2. Actualizar el mensaje de estado
    updateFilterStatus(searchText);

    // 3. Renderizar
    renderProducts();
};

const updateFilterStatus = (searchText: string) => {
    if (!filterStatus) return;

    // Si no hay búsqueda ni categoría seleccionada (estamos en "Todas"), ocultamos
    if (searchText === '' && activeCategory === 'all') {
        filterStatus.classList.add('hidden');
        return;
    }

    filterStatus.classList.remove('hidden');
    
    // Si hay búsqueda, priorizamos ese mensaje
    if (searchText !== '') {
        filterStatus.textContent = `Resultados para "${searchText}" (${filteredProducts.length})`;
    } else {
        // Si solo es categoría, lo hacemos más sutil
        filterStatus.textContent = `${activeCategory} • ${filteredProducts.length} productos`;
    }
};

// --- Inicialización y Eventos ---
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    renderCategories();
    updateCartCounter();

    productsGrid?.addEventListener('click', (e) => {
        const target = e.target as HTMLButtonElement;
        if (target.classList.contains('btn-add')) {
            const id = Number(target.dataset.id);
            addToCart(id, target);
        }
    });

    searchInput?.addEventListener('input', applyFilters);
    logoutBtn?.addEventListener('click', () => logout());
});