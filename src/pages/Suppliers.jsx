import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTruck } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .sup-root {
    min-height: 100vh;
    background: #faf9f7;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 32px 36px 48px 28px;
  }
  .sup-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 28px;
    flex-wrap: wrap;
    gap: 16px;
  }
  .sup-eyebrow {
    font-size: 10.5px; font-weight: 700;
    color: #c96b5f; letter-spacing: 0.1em;
    text-transform: uppercase; margin: 0 0 4px;
  }
  .sup-title {
    font-size: 26px; font-weight: 800;
    color: #1c1714; letter-spacing: -0.04em;
    margin: 0; line-height: 1;
  }
  .sup-subtitle {
    font-size: 12px; color: #9a9090; margin: 6px 0 0;
  }
  .btn-new {
    display: inline-flex; align-items: center; gap: 8px;
    background: #c96b5f; color: #fff;
    border: none; border-radius: 12px;
    padding: 11px 20px;
    font-family: 'Sora', sans-serif;
    font-size: 13px; font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(201,107,95,0.35);
    transition: all 0.15s;
  }
  .btn-new:hover { background: #b85e53; transform: translateY(-2px); }

  .sup-toolbar {
    display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;
  }
  .sup-search-wrap {
    display: flex; align-items: center; gap: 8px;
    background: #fff; border: 1px solid #e8e2d8;
    border-radius: 10px; padding: 9px 14px;
    flex: 1; max-width: 360px;
    transition: border-color 0.15s;
  }
  .sup-search-wrap:focus-within { border-color: #c96b5f; }
  .sup-search-input {
    border: none; outline: none; background: transparent;
    font-size: 12.5px; font-family: 'Sora', sans-serif;
    color: #1c1714; width: 100%;
  }

  .sup-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
  }
  .sup-card {
    background: #fff;
    border: 1px solid #f4f1ec;
    border-radius: 16px;
    padding: 20px;
    transition: box-shadow 0.15s;
  }
  .sup-card:hover { box-shadow: 0 4px 16px rgba(28,23,20,0.08); }

  .sup-card-header {
    display: flex; align-items: center;
    justify-content: space-between; margin-bottom: 14px;
  }
  .sup-card-icon {
    width: 40px; height: 40px;
    background: #f9eeec; border: 1px solid #f0d0cb;
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    color: #c96b5f; font-size: 16px;
  }
  .sup-card-actions { display: flex; gap: 6px; }
  .sup-btn-edit {
    width: 30px; height: 30px; border-radius: 8px;
    border: 1px solid #e8e2d8; background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: #9a9090; font-size: 11px;
    transition: all 0.13s;
  }
  .sup-btn-edit:hover { border-color: #f0d0cb; background: #f9eeec; color: #c96b5f; }
  .sup-btn-del {
    width: 30px; height: 30px; border-radius: 8px;
    border: 1px solid #fecaca; background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: #fca5a5; font-size: 11px;
    transition: all 0.13s;
  }
  .sup-btn-del:hover { border-color: #f87171; background: #fef2f2; color: #dc2626; }

  .sup-card-name {
    font-size: 14px; font-weight: 700; color: #1c1714; margin: 0 0 4px;
  }
  .sup-card-ruc {
    font-size: 11px; color: #9a9090; margin: 0 0 12px;
    font-family: monospace;
  }
  .sup-card-info { display: flex; flex-direction: column; gap: 5px; }
  .sup-card-row {
    display: flex; align-items: center; gap: 8px;
    font-size: 12px; color: #6b5f58;
  }
  .sup-card-label {
    font-size: 9.5px; font-weight: 700;
    color: #b8a898; text-transform: uppercase;
    letter-spacing: 0.06em; min-width: 60px;
  }

  .sup-empty {
    grid-column: 1/-1;
    text-align: center; padding: 64px 0;
    color: #9a9090;
  }
  .sup-empty-icon { font-size: 48px; margin-bottom: 12px; }

  /* Modal */
  .sup-modal-overlay {
    position: fixed; inset: 0;
    background: rgba(28,23,20,0.45);
    display: flex; align-items: center; justify-content: center;
    z-index: 50; padding: 20px;
    backdrop-filter: blur(2px);
  }
  .sup-modal {
    background: #fff; border-radius: 22px;
    border: 1px solid #f4f1ec;
    box-shadow: 0 24px 64px rgba(28,23,20,0.18);
    width: 100%; max-width: 520px;
    max-height: 90vh; overflow-y: auto;
    padding: 28px;
  }
  .sup-modal-title {
    font-size: 18px; font-weight: 800;
    color: #1c1714; margin: 0 0 20px;
  }
  .sup-field { margin-bottom: 14px; }
  .sup-label {
    display: block; font-size: 10.5px; font-weight: 600;
    color: #9a9090; text-transform: uppercase;
    letter-spacing: 0.08em; margin-bottom: 6px;
  }
  .sup-input {
    width: 100%; padding: 10px 14px;
    border: 1px solid #e8e2d8; border-radius: 10px;
    font-size: 13px; font-family: 'Sora', sans-serif;
    color: #1c1714; background: #faf9f7;
    outline: none; box-sizing: border-box;
    transition: border-color 0.15s;
  }
  .sup-input:focus { border-color: #c96b5f; background: #fff; }
  .sup-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .sup-modal-footer {
    display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;
  }
  .sup-btn-cancel {
    padding: 10px 20px; border-radius: 10px;
    border: 1px solid #e8e2d8; background: #fff;
    font-size: 13px; font-weight: 600;
    font-family: 'Sora', sans-serif;
    color: #6b5f58; cursor: pointer;
  }
  .sup-btn-save {
    padding: 10px 20px; border-radius: 10px;
    border: none; background: #c96b5f; color: #fff;
    font-size: 13px; font-weight: 600;
    font-family: 'Sora', sans-serif; cursor: pointer;
    transition: background 0.15s;
  }
  .sup-btn-save:hover { background: #b85e53; }
`;

const emptyForm = {
  nombre: '', ruc: '', contacto: '', email: '',
  telefono: '', direccion: '', ciudad: '', pais: 'Perú', notas: ''
};

export default function Suppliers() {
  const [suppliers, setSuppliers]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editing, setEditing]       = useState(null);
  const [form, setForm]             = useState(emptyForm);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/suppliers', { params: { search, limit: 100 } });
      if (res.data.success) setSuppliers(res.data.data);
    } catch {
      toast.error('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSuppliers(); }, [search]);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (supplier) => {
    setEditing(supplier);
    setForm({
      nombre:    supplier.nombre    || '',
      ruc:       supplier.ruc       || '',
      contacto:  supplier.contacto  || '',
      email:     supplier.email     || '',
      telefono:  supplier.telefono  || '',
      direccion: supplier.direccion || '',
      ciudad:    supplier.ciudad    || '',
      pais:      supplier.pais      || 'Perú',
      notas:     supplier.notas     || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nombre) return toast.error('El nombre es obligatorio');
    try {
      if (editing) {
        await api.put(`/suppliers/${editing.id}`, form);
        toast.success('Proveedor actualizado');
      } else {
        await api.post('/suppliers', form);
        toast.success('Proveedor creado');
      }
      setShowModal(false);
      fetchSuppliers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar');
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar proveedor "${nombre}"?`)) return;
    try {
      await api.delete(`/suppliers/${id}`);
      toast.success('Proveedor eliminado');
      fetchSuppliers();
    } catch {
      toast.error('Error al eliminar');
    }
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <>
      <style>{CSS}</style>
      <div className="sup-root">

        {/* Header */}
        <div className="sup-header">
          <div>
            <p className="sup-eyebrow">✦ Inventario</p>
            <h1 className="sup-title">Proveedores</h1>
            <p className="sup-subtitle">Gestiona los proveedores y sus datos de contacto</p>
          </div>
          <button className="btn-new" onClick={openNew}>
            <FaPlus /> Nuevo Proveedor
          </button>
        </div>

        {/* Toolbar */}
        <div className="sup-toolbar">
          <div className="sup-search-wrap">
            <FaSearch style={{ color: '#b8a898', fontSize: 11 }} />
            <input
              className="sup-search-input"
              placeholder="Buscar por nombre, RUC, email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <span style={{ fontSize: 12, color: '#9a9090', alignSelf: 'center' }}>
            {suppliers.length} proveedores
          </span>
        </div>

        {/* Grid */}
        <div className="sup-grid">
          {loading ? (
            <p style={{ color: '#9a9090', fontSize: 13 }}>Cargando...</p>
          ) : suppliers.length === 0 ? (
            <div className="sup-empty">
              <div className="sup-empty-icon">🚚</div>
              <p style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px' }}>Sin proveedores</p>
              <p style={{ fontSize: 12, margin: 0 }}>Agrega tu primer proveedor</p>
            </div>
          ) : (
            suppliers.map(s => (
              <div key={s.id} className="sup-card">
                <div className="sup-card-header">
                  <div className="sup-card-icon"><FaTruck /></div>
                  <div className="sup-card-actions">
                    <button className="sup-btn-edit" onClick={() => openEdit(s)} title="Editar">
                      <FaEdit />
                    </button>
                    <button className="sup-btn-del" onClick={() => handleDelete(s.id, s.nombre)} title="Eliminar">
                      <FaTrash />
                    </button>
                  </div>
                </div>
                <p className="sup-card-name">{s.nombre}</p>
                <p className="sup-card-ruc">RUC: {s.ruc || '—'}</p>
                <div className="sup-card-info">
                  {s.contacto  && <div className="sup-card-row"><span className="sup-card-label">Contacto</span>{s.contacto}</div>}
                  {s.email     && <div className="sup-card-row"><span className="sup-card-label">Email</span>{s.email}</div>}
                  {s.telefono  && <div className="sup-card-row"><span className="sup-card-label">Teléfono</span>{s.telefono}</div>}
                  {s.ciudad    && <div className="sup-card-row"><span className="sup-card-label">Ciudad</span>{s.ciudad}, {s.pais}</div>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="sup-modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="sup-modal">
            <h2 className="sup-modal-title">
              {editing ? 'Editar Proveedor' : 'Nuevo Proveedor'}
            </h2>

            <div className="sup-field">
              <label className="sup-label">Nombre *</label>
              <input className="sup-input" value={form.nombre}
                onChange={e => set('nombre', e.target.value)} placeholder="Nombre del proveedor" />
            </div>

            <div className="sup-grid-2">
              <div className="sup-field">
                <label className="sup-label">RUC</label>
                <input className="sup-input" value={form.ruc}
                  onChange={e => set('ruc', e.target.value)} placeholder="20123456789" />
              </div>
              <div className="sup-field">
                <label className="sup-label">Teléfono</label>
                <input className="sup-input" value={form.telefono}
                  onChange={e => set('telefono', e.target.value)} placeholder="+51 999 999 999" />
              </div>
            </div>

            <div className="sup-grid-2">
              <div className="sup-field">
                <label className="sup-label">Contacto</label>
                <input className="sup-input" value={form.contacto}
                  onChange={e => set('contacto', e.target.value)} placeholder="Nombre del contacto" />
              </div>
              <div className="sup-field">
                <label className="sup-label">Email</label>
                <input className="sup-input" type="email" value={form.email}
                  onChange={e => set('email', e.target.value)} placeholder="proveedor@email.com" />
              </div>
            </div>

            <div className="sup-field">
              <label className="sup-label">Dirección</label>
              <input className="sup-input" value={form.direccion}
                onChange={e => set('direccion', e.target.value)} placeholder="Av. Industrial 123" />
            </div>

            <div className="sup-grid-2">
              <div className="sup-field">
                <label className="sup-label">Ciudad</label>
                <input className="sup-input" value={form.ciudad}
                  onChange={e => set('ciudad', e.target.value)} placeholder="Lima" />
              </div>
              <div className="sup-field">
                <label className="sup-label">País</label>
                <input className="sup-input" value={form.pais}
                  onChange={e => set('pais', e.target.value)} placeholder="Perú" />
              </div>
            </div>

            <div className="sup-field">
              <label className="sup-label">Notas</label>
              <textarea className="sup-input" value={form.notas}
                onChange={e => set('notas', e.target.value)}
                placeholder="Notas adicionales..." rows={3}
                style={{ resize: 'vertical' }} />
            </div>

            <div className="sup-modal-footer">
              <button className="sup-btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="sup-btn-save" onClick={handleSave}>
                {editing ? 'Guardar cambios' : 'Crear proveedor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}