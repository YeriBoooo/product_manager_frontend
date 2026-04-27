import React, { useState } from 'react';
import { createProduct, updateProduct } from '../services/api';
import ProductTable from '../components/ProductTable/ProductTable';
import ProductForm from '../components/ProductForm/ProductForm';
import { FaPlus, FaBox, FaLayerGroup } from 'react-icons/fa';
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  :root {
    --rose-50:  #fef6f8;
    --rose-100: #fce8ed;
    --rose-200: #f8d0d9;
    --rose-300: #f0b0bc;
    --rose-400: #e08898;
    --terr:     #c96b5f;
    --terr-lt:  #fdf0f2;
    --terr-bd:  #f5cdd4;
    --ink:      #1c1417;
    --ink-60:   #6b5458;
    --ink-40:   #9a8890;
  }

  .prod-root {
    min-height: 100vh;
    background: var(--rose-50);
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 32px 36px 48px 28px;
  }

  .prod-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 32px;
    gap: 16px;
    flex-wrap: wrap;
  }

  .prod-eyebrow {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--terr);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin: 0 0 4px;
  }

  .prod-title {
    font-size: 26px;
    font-weight: 800;
    color: var(--ink);
    letter-spacing: -0.04em;
    margin: 0;
    line-height: 1;
  }

  .prod-subtitle {
    font-size: 12px;
    color: var(--ink-40);
    margin: 6px 0 0;
    font-weight: 400;
  }

  .btn-new {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--terr);
    color: #fff;
    border: none;
    border-radius: 12px;
    padding: 11px 20px;
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    letter-spacing: -0.01em;
    box-shadow: 0 4px 14px rgba(201,107,95,0.35);
    transition: background 0.15s, transform 0.15s, box-shadow 0.15s;
    white-space: nowrap;
  }

  .btn-new:hover {
    background: #b85e53;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(201,107,95,0.4);
  }

  .btn-new:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px rgba(201,107,95,0.3);
  }

  .btn-new-icon {
    width: 22px; height: 22px;
    border-radius: 6px;
    background: rgba(255,255,255,0.22);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px;
    flex-shrink: 0;
  }

  .prod-stats {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }

  .stat-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #fff;
    border: 1px solid var(--rose-200);
    border-radius: 12px;
    padding: 10px 16px;
    font-family: 'Sora', sans-serif;
  }

  .stat-pill-icon {
    width: 30px; height: 30px;
    border-radius: 8px;
    background: var(--terr-lt);
    border: 1px solid var(--terr-bd);
    display: flex; align-items: center; justify-content: center;
    color: var(--terr);
    font-size: 12px;
    flex-shrink: 0;
  }

  .stat-pill-label {
    font-size: 10px;
    color: var(--ink-40);
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    display: block;
  }

  .stat-pill-value {
    font-size: 15px;
    font-weight: 800;
    color: var(--ink);
    letter-spacing: -0.02em;
    display: block;
    line-height: 1.1;
  }

  .prod-card {
    background: #fff;
    border-radius: 20px;
    border: 1px solid var(--rose-100);
    box-shadow: 0 2px 12px rgba(201,107,95,0.06);
    overflow: hidden;
  }

  .prod-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px 18px;
    border-bottom: 1px solid var(--rose-100);
    flex-wrap: wrap;
    gap: 12px;
  }

  .prod-card-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink);
    letter-spacing: -0.02em;
    margin: 0;
  }

  .prod-card-badge {
    font-size: 10px;
    font-weight: 700;
    background: var(--rose-100);
    color: var(--terr);
    border: 1px solid var(--terr-bd);
    padding: 4px 12px;
    border-radius: 20px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(28,20,23,0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50;
    padding: 20px;
    backdrop-filter: blur(2px);
    animation: fadeIn 0.18s ease;
  }

  .modal-box {
    background: #fff;
    border-radius: 22px;
    border: 1px solid var(--rose-100);
    box-shadow: 0 24px 64px rgba(28,20,23,0.18);
    width: 100%;
    max-width: 560px;
    max-height: 90vh;
    overflow-y: auto;
    animation: slideUp 0.22s ease;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22px 26px 0;
  }

  .modal-eyebrow {
    font-size: 10px;
    font-weight: 700;
    color: var(--terr);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin: 0 0 3px;
  }

  .modal-title {
    font-size: 18px;
    font-weight: 800;
    color: var(--ink);
    letter-spacing: -0.03em;
    margin: 0;
  }

  .modal-close {
    width: 32px; height: 32px;
    border-radius: 9px;
    border: 1px solid var(--rose-200);
    background: var(--rose-50);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    font-size: 16px;
    color: var(--ink-40);
    transition: background 0.13s, color 0.13s, border-color 0.13s;
    font-family: monospace;
    flex-shrink: 0;
  }

  .modal-close:hover {
    background: var(--terr-lt);
    border-color: var(--terr-bd);
    color: var(--terr);
  }

  @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
  @keyframes slideUp { from { transform: translateY(18px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }

  @media (max-width: 1023px) {
    .prod-root { margin-left: 0; padding: 20px 16px 32px; }
  }
  @media (max-width: 768px) {
    .prod-title { font-size: 22px; }
    .prod-stats { gap: 8px; }
  }
`;

const Products = () => {
  const [showForm,       setShowForm]       = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [refreshKey,     setRefreshKey]     = useState(0);
  const [stats,          setStats]          = useState({ total: 0, categories: 0 });

  const handleCreateProduct = async (productData) => {
    const response = await createProduct(productData);
    if (response.data.success) {
      setRefreshKey(prev => prev + 1);
      return response;
    }
    throw new Error(response.data.message);
  };

  const handleUpdateProduct = async (productData) => {
    const response = await updateProduct(editingProduct.id, productData);
    if (response.data.success) {
      setRefreshKey(prev => prev + 1);
      return response;
    }
    throw new Error(response.data.message);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  return (
    <>
      <style>{CSS}</style>

      <div className="prod-root">

        {/* HEADER */}
        <div className="prod-header">
          <div className="prod-header-left">
            <p className="prod-eyebrow">✦ Inventario</p>
            <h1 className="prod-title">Gestión de Productos</h1>
            <p className="prod-subtitle">Administra, edita y registra todos los productos del inventario</p>
          </div>
          <button className="btn-new" onClick={() => setShowForm(true)}>
            <span className="btn-new-icon"><FaPlus /></span>
            Nuevo Producto
          </button>
        </div>

        {/* STATS */}
        <div className="prod-stats">
          <div className="stat-pill">
            <div className="stat-pill-icon"><FaBox /></div>
            <div>
              <span className="stat-pill-label">Total registros</span>
              <span className="stat-pill-value">{stats.total}</span>
            </div>
          </div>
          <div className="stat-pill">
            <div className="stat-pill-icon"><FaLayerGroup /></div>
            <div>
              <span className="stat-pill-label">Categorías</span>
              <span className="stat-pill-value">{stats.categories}</span>
            </div>
          </div>
        </div>

        {/* TABLA */}
        <div className="prod-card">
          <div className="prod-card-header">
            <p className="prod-card-title">Listado de productos</p>
            <span className="prod-card-badge">Inventario activo</span>
          </div>

          <ProductTable
            key={refreshKey}
            onEdit={handleEdit}
            onStatsChange={setStats}
          />
        </div>

      </div>

      {/* MODAL */}
      {showForm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && handleCloseForm()}>
          <div className="modal-box">
            <div className="modal-header">
              <div>
                <p className="modal-eyebrow">{editingProduct ? '✦ Editar registro' : '✦ Nuevo registro'}</p>
                <h2 className="modal-title">{editingProduct ? 'Editar Producto' : 'Agregar Producto'}</h2>
              </div>
              <button className="modal-close" onClick={handleCloseForm}>✕</button>
            </div>
            <ProductForm
              product={editingProduct}
              onSave={editingProduct ? handleUpdateProduct : handleCreateProduct}
              onClose={handleCloseForm}
              isEditing={!!editingProduct}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default Products;