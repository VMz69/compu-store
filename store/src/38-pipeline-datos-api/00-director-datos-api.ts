// API pública del pipeline de datos de la API (D-14): cliente, adaptadores, catálogo reactivo,
// precarga, validación del carrito, refresco al navegar y reseñas (L17).
export { ApiError } from './01-cliente-api'
export { SIN_IMAGEN } from './02-adaptadores'
export { useCatalogStore, useProducts, useCategories, useBrands, useOfferCampaigns } from './03-catalogo.datos'
export { precargar } from './04-precarga'
export { validarCarrito } from './05-carrito.api'
export { iniciarRefresco, refrescar } from './06-refresco'
export { enviarResena, obtenerResenas } from './07-resenas.api'
