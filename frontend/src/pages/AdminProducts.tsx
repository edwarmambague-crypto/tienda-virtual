import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  createProduct, deleteProduct, getCategories, getProducts, updateProduct,
  type ProductInput,
} from '../services/productService';
import type { Category, Product } from '../types';
import { formatCurrency } from '../utils/format';
import { errorText } from '../utils/errors';
import Spinner from '../components/Spinner';
import './AdminCrud.css';
import ProductImage from '../components/ProductImage';

interface FormValues {
  name: string;
  description: string;
  price: string;
  stock: string;
  imageUrl: string;
  categoryId: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const emptyForm: FormValues = {
  name: '',
  description: '',
  price: '',
  stock: '',
  imageUrl: '',
  categoryId: '',
};

const isNonNegativeInt = (value: string) =>
  value.trim() !== '' && Number.isInteger(Number(value)) && Number(value) >= 0;

function validate(v: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.name.trim()) errors.name = 'El nombre es obligatorio.';
  if (!isNonNegativeInt(v.price)) errors.price = 'El precio debe ser un entero mayor o igual a 0.';
  if (!isNonNegativeInt(v.stock)) errors.stock = 'El stock debe ser un entero mayor o igual a 0.';
  if (!v.categoryId) errors.categoryId = 'Elige una categoría.';
  return errors;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refresh = async () => setProducts(await getProducts());

  useEffect(() => {
    let cancelled = false;
    Promise.all([getProducts(), getCategories()])
      .then(([p, c]) => {
        if (cancelled) return;
        setProducts(p);
        setCategories(c);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(errorText(err, 'No se pudieron cargar los productos.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      stock: String(p.stock),
      imageUrl: p.imageUrl,
      categoryId: String(p.categoryId),
    });
    setErrors({});
    setSubmitError(null);
    setActionError(null);
    setMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setSubmitError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setActionError(null);
    setMessage(null);

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const input: ProductInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      imageUrl: form.imageUrl.trim() || undefined,
      categoryId: Number(form.categoryId),
    };

    setSubmitting(true);
    try {
      if (editingId === null) {
        await createProduct(input);
        setMessage('Producto creado.');
      } else {
        await updateProduct(editingId, input);
        setMessage('Producto actualizado.');
      }
      setForm(emptyForm);
      setEditingId(null);
      await refresh();
    } catch (err) {
      setSubmitError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`¿Eliminar el producto "${product.name}"?`)) return;
    setActionError(null);
    setMessage(null);
    try {
      await deleteProduct(product.id);
      if (editingId === product.id) cancelEdit();
      setMessage('Producto eliminado.');
      await refresh();
    } catch (err) {
      setActionError(errorText(err)); // ej. 409: el producto tiene pedidos asociados
    }
  };

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? '—';

  if (loading) return <Spinner text="Cargando productos..." />;
  if (loadError) return <div className="state-box error">{loadError}</div>;

  return (
    <div>
      <h1>Productos (administración)</h1>

      <form className="card admin-form" onSubmit={handleSubmit} noValidate>
        <h2 className="full">
          {editingId === null ? 'Nuevo producto' : `Editando producto #${editingId}`}
        </h2>

        <label className="field full">
          Nombre
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className={errors.name ? 'invalid' : ''}
          />
          {errors.name && <span className="field-error" role="alert">{errors.name}</span>}
        </label>

        <label className="field full">
          Descripción
          <textarea name="description" value={form.description} onChange={handleChange} />
        </label>

        <label className="field">
          Precio (COP)
          <input
            name="price"
            type="number"
            min={0}
            value={form.price}
            onChange={handleChange}
            className={errors.price ? 'invalid' : ''}
          />
          {errors.price && <span className="field-error" role="alert">{errors.price}</span>}
        </label>

        <label className="field">
          Stock
          <input
            name="stock"
            type="number"
            min={0}
            value={form.stock}
            onChange={handleChange}
            className={errors.stock ? 'invalid' : ''}
          />
          {errors.stock && <span className="field-error" role="alert">{errors.stock}</span>}
        </label>

        <label className="field">
          Categoría
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className={errors.categoryId ? 'invalid' : ''}
          >
            <option value="">Elige una categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.categoryId && (
            <span className="field-error" role="alert">{errors.categoryId}</span>
          )}
        </label>

        <label className="field">
          URL de la imagen (opcional)
          <input name="imageUrl" value={form.imageUrl} onChange={handleChange} />
        </label>

        {submitError && <p className="form-error full" role="alert">{submitError}</p>}

        <div className="admin-form-actions">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : editingId === null ? 'Crear producto' : 'Guardar cambios'}
          </button>
          {editingId !== null && (
            <button className="btn btn-outline" type="button" onClick={cancelEdit}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {message && <p className="success-msg">✔ {message}</p>}
      {actionError && <p className="form-error" role="alert">{actionError}</p>}

      {products.length === 0 ? (
        <div className="state-box">Todavía no hay productos.</div>
      ) : (
        <div className="card data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th></th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <ProductImage className="admin-thumb" src={p.imageUrl} alt={p.name} />
                  <td>{p.name}</td>
                  <td>{categoryName(p.categoryId)}</td>
                  <td>{formatCurrency(p.price)}</td>
                  <td>{p.stock}</td>
                  <td className="row-actions">
                    <button className="btn btn-outline" onClick={() => startEdit(p)}>
                      Editar
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(p)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}