import type { Category, Product } from '../types';
import { api, ApiError } from './api';

export interface ProductFilters {
  search?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
  categoryId: number;
}

// La base permite productos sin imagen; la interfaz siempre necesita una
interface ApiProduct extends Omit<Product, 'imageUrl'> {
  imageUrl: string | null;
}

const toProduct = (p: ApiProduct): Product => ({
  ...p,
  imageUrl: p.imageUrl ?? `https://picsum.photos/seed/producto-${p.id}/400/300`,
});

export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.categoryId !== undefined) params.set('categoryId', String(filters.categoryId));
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));

  const query = params.toString();
  const products = await api<ApiProduct[]>(`/products${query ? `?${query}` : ''}`);
  return products.map(toProduct);
}

export async function getProductById(id: number): Promise<Product | undefined> {
  try {
    return toProduct(await api<ApiProduct>(`/products/${id}`));
  } catch (error) {
    // 404: no existe. 400: el id de la URL ni siquiera es un número.
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return undefined;
    }
    throw error;
  }
}

export const getCategories = () => api<Category[]>('/categories');

// ----- Operaciones de administrador -----

export const createProduct = async (input: ProductInput) =>
  toProduct(await api<ApiProduct>('/products', { method: 'POST', body: input }));

export const updateProduct = async (id: number, input: ProductInput) =>
  toProduct(await api<ApiProduct>(`/products/${id}`, { method: 'PATCH', body: input }));

export const deleteProduct = (id: number) => api<void>(`/products/${id}`, { method: 'DELETE' });

export const createCategory = (name: string) =>
  api<Category>('/categories', { method: 'POST', body: { name } });

export const updateCategory = (id: number, name: string) =>
  api<Category>(`/categories/${id}`, { method: 'PATCH', body: { name } });

export const deleteCategory = (id: number) =>
  api<void>(`/categories/${id}`, { method: 'DELETE' });