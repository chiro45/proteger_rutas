# 🍔 Food Store - E-commerce App

Proyecto desarrollado para el primer parcial de Programación III. Consiste en una aplicación de gestión de pedidos para un local gastronómico, construida con TypeScript y Vite.

## 🚀 Funcionalidades

- **Catálogo Dinámico**: Carga de productos desde una fuente de datos centralizada.
- **Filtros Avanzados**: Búsqueda por nombre y filtrado por categorías de forma combinada.
- **Carrito de Compras**: Gestión de cantidades, cálculo de totales en tiempo real y eliminación de productos.
- **Persistencia**: Uso de localStorage para mantener el estado del pedido tras recargar la página.
- **Diseño Responsive**: Interfaz optimizada para diferentes tamaños de pantalla.

## 🛠️ Tecnologías Utilizadas

- **HTML5**: Estructura semántica de la aplicación para las vistas de Catálogo, Carrito y Autenticación.
- **JavaScript (ES6+)**: Implementación de lógica dinámica, manipulación del DOM y persistencia de datos a través de la API de LocalStorage.
- **TypeScript**: Uso de tipado fuerte e interfaces para garantizar la integridad de los datos y un desarrollo más robusto sobre el entorno de Vite.
- **CSS**: Estilos personalizados mediante el uso de variables CSS, Flexbox y Grid para lograr una interfaz moderna y responsiva sin dependencias externas.
- **LocalStorage API**: Para la persistencia de datos en el cliente.

## 📂 Estructura del Proyecto

```
src/
├── data/       # Fuente de datos obligatoria (data.ts)
├── pages/      # Lógica y HTML de las diferentes vistas (Home, Cart, Auth)
├── types/      # Definición de interfaces y tipos de TypeScript
├── utils/      # Funciones auxiliares y lógica compartida (Auth, Storage)
└── style.css   # Estilos globales
```

## 🔧 Decisiones Técnicas Destacadas

- **Delegación de Eventos**: Se implementó esta técnica en el carrito para optimizar el rendimiento y manejar eficientemente los elementos dinámicos.
- **Clean Code**: Refactorización de funciones para seguir el principio de "Única Fuente de Verdad", centralizando el renderizado y la sincronización de datos.
- **Feedback de Usuario**: Implementación de mensajes temporales (Toasts) y validación de stock para mejorar la UX.

## 📦 Instalación y Uso

1. Clonar el repositorio
2. Instalar dependencias: `npm install` o `pnpm install`
3. Ejecutar en modo desarrollo: `npm run dev`
4. Construir para producción: `npm run build`

### Desarrollado por: Gabriela Machin 👩‍💻