import { useEffect, useState } from 'react';
import { getProducts, getCategories } from '../services/productService';
import type { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';
import ProductFilters, { type FilterValues } from '../components/ProductFilters';
import Spinner from '../components/Spinner';
import { useDebounce } from '../hooks/useDebounce';
import { errorText } from '../utils/errors';
import './Catalog.css';

const emptyFilters: FilterValues = {
  search: '',
  categoryId: '',
  minPrice: '',
  maxPrice: '',
};

// El servidor exige enteros >= 0: se normaliza lo que escriba el usuario
const toPrice = (value: string) =>
  value === '' ? undefined : Math.max(0, Math.round(Number(value)));

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState<FilterValues>(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // La API se consulta cuando el usuario deja de escribir, no en cada tecla
  const debouncedFilters = useDebounce(filters, 400);

  // Cambia los filtros y activa la carga desde el evento (no desde el efecto)
  const updateFilters = (next: FilterValues) => {
    setLoading(true);
    setError(null);
    setFilters(next);
  };

  // Un objeto nuevo en cada limpieza, para que React siempre detecte el cambio
  const clearFilters = () => updateFilters({ ...emptyFilters });

  // Categorías: se cargan una sola vez
  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  // Productos: se recargan cuando los filtros (ya estabilizados) cambian
  useEffect(() => {
    let cancelled = false;

    getProducts({
      search: debouncedFilters.search.trim() || undefined,
      categoryId: debouncedFilters.categoryId ? Number(debouncedFilters.categoryId) : undefined,
      minPrice: toPrice(debouncedFilters.minPrice),
      maxPrice: toPrice(debouncedFilters.maxPrice),
    })
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch((err) => {
        if (!cancelled) setError(errorText(err, 'No se pudieron cargar los productos.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    // Evita que una respuesta vieja pise a una más reciente
    return () => {
      cancelled = true;
    };
  }, [debouncedFilters]);

  return (
    <div>
      <h1>Catálogo</h1>
      <ProductFilters
        values={filters}
        categories={categories}
        onChange={updateFilters}
        onClear={clearFilters}
      />

      {loading && <Spinner text="Cargando productos..." />}

      {!loading && error && <div className="state-box error">{error}</div>}

      {!loading && !error && products.length === 0 && (
        <div className="state-box">
          <p>No encontramos productos con esos filtros.</p>
          <button className="btn btn-outline" onClick={clearFilters}>
            Limpiar filtros
          </button>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}