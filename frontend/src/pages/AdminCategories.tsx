import { useEffect, useState, type FormEvent } from 'react';
import {
  createCategory, deleteCategory, getCategories, updateCategory,
} from '../services/productService';
import type { Category } from '../types';
import { errorText } from '../utils/errors';
import Spinner from '../components/Spinner';
import './AdminCrud.css';

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refresh = async () => setCategories(await getCategories());

  useEffect(() => {
    let cancelled = false;
    getCategories()
      .then((data) => {
        if (!cancelled) setCategories(data);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(errorText(err, 'No se pudieron cargar las categorías.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setActionError(null);
    setMessage(null);

    if (!name.trim()) {
      setFormError('El nombre es obligatorio.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId === null) {
        await createCategory(name.trim());
        setMessage('Categoría creada.');
      } else {
        await updateCategory(editingId, name.trim());
        setMessage('Categoría actualizada.');
      }
      setName('');
      setEditingId(null);
      await refresh();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) return;
    setActionError(null);
    setMessage(null);
    try {
      await deleteCategory(category.id);
      if (editingId === category.id) cancelEdit();
      setMessage('Categoría eliminada.');
      await refresh();
    } catch (err) {
      setActionError(errorText(err)); // ej. 409: tiene productos asociados
    }
  };

  if (loading) return <Spinner text="Cargando categorías..." />;
  if (loadError) return <div className="state-box error">{loadError}</div>;

  return (
    <div>
      <h1>Categorías (administración)</h1>

      <form className="card admin-form" onSubmit={handleSubmit} noValidate>
        <label className="field full">
          {editingId === null ? 'Nueva categoría' : `Editando categoría #${editingId}`}
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFormError(null);
            }}
            placeholder="Nombre de la categoría"
            className={formError ? 'invalid' : ''}
          />
          {formError && <span className="field-error" role="alert">{formError}</span>}
        </label>
        <div className="admin-form-actions">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : editingId === null ? 'Crear' : 'Guardar cambios'}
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

      {categories.length === 0 ? (
        <div className="state-box">Todavía no hay categorías.</div>
      ) : (
        <div className="card data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  <td className="row-actions">
                    <button
                        className="btn btn-outline"
                            onClick={() => {
                                setEditingId(c.id);
                                setName(c.name);
                                setFormError(null);
                                setMessage(null);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                >
                            Editar
                        </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(c)}>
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