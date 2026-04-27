import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CSS = `
  .pf-body {
    padding: 24px 26px 28px;
    font-family: 'Sora', sans-serif;
  }
  .pf-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .pf-col-full { grid-column: 1 / -1; }
  @media (max-width: 540px) {
    .pf-grid { grid-template-columns: 1fr; }
    .pf-col-full { grid-column: 1; }
  }
  .pf-field { display: flex; flex-direction: column; gap: 5px; }
  .pf-label {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--ink-60);
    text-transform: uppercase;
    letter-spacing: 0.07em;
  }
  .pf-label-req { color: var(--terr); margin-left: 2px; }
  .pf-input, .pf-select, .pf-textarea {
    border: 1px solid var(--rose-200);
    border-radius: 10px;
    padding: 9px 13px;
    font-size: 13px;
    font-family: 'Sora', sans-serif;
    color: var(--ink);
    background: #fff;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    width: 100%;
    box-sizing: border-box;
  }
  .pf-input::placeholder, .pf-textarea::placeholder { color: var(--ink-40); }
  .pf-input:focus, .pf-select:focus, .pf-textarea:focus {
    border-color: var(--terr-bd);
    box-shadow: 0 0 0 3px rgba(201,107,95,0.10);
  }
  .pf-input.error, .pf-select.error, .pf-textarea.error {
    border-color: #f87171;
    background: #fff8f8;
  }
  .pf-input.error:focus, .pf-select.error:focus, .pf-textarea.error:focus {
    box-shadow: 0 0 0 3px rgba(239,68,68,0.10);
  }
  .pf-input:disabled {
    background: var(--rose-50);
    color: var(--ink-40);
    cursor: not-allowed;
  }
  .pf-textarea { resize: vertical; min-height: 72px; }
  .pf-error {
    font-size: 10.5px;
    color: #dc2626;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .pf-section {
    font-size: 9px;
    font-weight: 700;
    color: var(--terr);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    gap: 8px;
    grid-column: 1 / -1;
    margin-top: 4px;
  }
  .pf-section::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--rose-200);
  }
  .pf-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 18px 26px 22px;
    border-top: 1px solid var(--rose-100);
    margin-top: 8px;
  }
  .pf-btn-cancel {
    padding: 9px 20px;
    border-radius: 10px;
    border: 1px solid var(--rose-200);
    background: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-60);
    cursor: pointer;
    transition: all 0.15s;
  }
  .pf-btn-cancel:hover {
    border-color: var(--terr-bd);
    background: var(--terr-lt);
    color: var(--terr);
  }
  .pf-btn-save {
    padding: 9px 24px;
    border-radius: 10px;
    border: none;
    background: var(--terr);
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #fff;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(201,107,95,0.30);
    transition: background 0.15s, transform 0.15s, box-shadow 0.15s;
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }
  .pf-btn-save:hover:not(:disabled) {
    background: #b85e53;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(201,107,95,0.38);
  }
  .pf-btn-save:active:not(:disabled) { transform: translateY(0); }
  .pf-btn-save:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    box-shadow: none;
  }
  @keyframes pfSpin { to { transform: rotate(360deg); } }
  .pf-spinner {
    width: 13px; height: 13px;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: pfSpin 0.7s linear infinite;
    flex-shrink: 0;
  }
  .pf-hint { font-size: 10px; color: var(--ink-40); font-weight: 400; }
  .pf-hint.good { color: #16a34a; }
  .pf-hint.bad  { color: #dc2626; }
`;

const CATEGORIAS = [
  'Tecnologia', 'Muebles', 'Accesorios', 'Hogar',
  'Ropa', 'Oficina', 'Alimentos', 'Otros',
];

/* ── FIELD fuera del componente principal ──
   Si estuviera DENTRO de ProductForm, React
   lo trataría como un tipo nuevo en cada render
   y desmontaría el input, haciendo perder el foco
   al escribir cada letra. Aquí afuera es estable. */
const Field = ({ label, required, error, children }) => (
  <div className="pf-field">
    <label className="pf-label">
      {label}{required && <span className="pf-label-req">*</span>}
    </label>
    {children}
    {error && <span className="pf-error">&#9888; {error}</span>}
  </div>
);

const ProductForm = ({ product, onSave, onClose, isEditing }) => {
  const [formData, setFormData] = useState({
    sku:           '',
    nombre:        '',
    descripcion:   '',
    categoria:     '',
    precio_compra: '',
    precio_venta:  '',
    stock_actual:  '',
    stock_minimo:  '',
    proveedor:     '',
    imagen:        '',
  });

  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (product && isEditing) {
      setFormData({
        sku:           product.sku           || '',
        nombre:        product.nombre        || '',
        descripcion:   product.descripcion   || '',
        categoria:     product.categoria     || '',
        precio_compra: product.precio_compra || '',
        precio_venta:  product.precio_venta  || '',
        stock_actual:  product.stock_actual  || '',
        stock_minimo:  product.stock_minimo  || '',
        proveedor:     product.proveedor     || '',
        imagen:        product.imagen        || '',
      });
    }
  }, [product, isEditing]);

  const validate = () => {
    const e = {};
    if (!formData.sku.trim())             e.sku = 'El SKU es requerido';
    else if (formData.sku.length < 3)     e.sku = 'Minimo 3 caracteres';
    if (!formData.nombre.trim())          e.nombre = 'El nombre es requerido';
    else if (formData.nombre.length < 2)  e.nombre = 'Minimo 2 caracteres';
    if (!formData.categoria)              e.categoria = 'Selecciona una categoria';
    const pc = parseFloat(formData.precio_compra);
    const pv = parseFloat(formData.precio_venta);
    if (!formData.precio_compra)          e.precio_compra = 'Precio de compra requerido';
    else if (pc < 0)                      e.precio_compra = 'Debe ser mayor a 0';
    if (!formData.precio_venta)           e.precio_venta = 'Precio de venta requerido';
    else if (!isNaN(pc) && pv < pc)       e.precio_venta = 'Debe ser mayor al precio de compra';
    if (formData.stock_actual === '')     e.stock_actual = 'Stock actual requerido';
    else if (parseInt(formData.stock_actual) < 0) e.stock_actual = 'No puede ser negativo';
    if (formData.stock_minimo === '')     e.stock_minimo = 'Stock minimo requerido';
    else if (parseInt(formData.stock_minimo) < 0) e.stock_minimo = 'No puede ser negativo';
    if (!formData.proveedor.trim())       e.proveedor = 'El proveedor es requerido';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) { toast.error('Corrige los errores antes de guardar'); return; }
    setLoading(true);
    try {
      await onSave({
        ...formData,
        precio_compra: parseFloat(formData.precio_compra),
        precio_venta:  parseFloat(formData.precio_venta),
        stock_actual:  parseInt(formData.stock_actual),
        stock_minimo:  parseInt(formData.stock_minimo),
      });
      toast.success(isEditing ? 'Producto actualizado' : 'Producto creado');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar producto');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const pc = parseFloat(formData.precio_compra);
  const pv = parseFloat(formData.precio_venta);
  const margen = !isNaN(pc) && !isNaN(pv) && pc > 0
    ? (((pv - pc) / pc) * 100).toFixed(1)
    : null;

  return (
    <>
      <style>{CSS}</style>

      <div className="pf-body">
        <div className="pf-grid">

          <div className="pf-section">Identificacion</div>

          <Field label="SKU" required error={errors.sku}>
            <input
              className={`pf-input${errors.sku ? ' error' : ''}`}
              type="text" name="sku"
              value={formData.sku}
              onChange={handleChange}
              placeholder="Ej: P001"
              disabled={isEditing}
            />
          </Field>

          <Field label="Nombre" required error={errors.nombre}>
            <input
              className={`pf-input${errors.nombre ? ' error' : ''}`}
              type="text" name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Nombre del producto"
            />
          </Field>

          <div className="pf-field pf-col-full">
            <label className="pf-label">Descripcion</label>
            <textarea
              className="pf-textarea"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              placeholder="Descripcion opcional del producto..."
            />
          </div>

          <div className="pf-section">Clasificacion</div>

          <Field label="Categoria" required error={errors.categoria}>
            <select
              className={`pf-select${errors.categoria ? ' error' : ''}`}
              name="categoria"
              value={formData.categoria}
              onChange={handleChange}
            >
              <option value="">Seleccionar...</option>
              {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>

          <Field label="Proveedor" required error={errors.proveedor}>
            <input
              className={`pf-input${errors.proveedor ? ' error' : ''}`}
              type="text" name="proveedor"
              value={formData.proveedor}
              onChange={handleChange}
              placeholder="Nombre del proveedor"
            />
          </Field>

        <Field label="Imagen (URL)">
          <input
            className="pf-input"
            type="text"
            name="imagen"
            value={formData.imagen}
            onChange={handleChange}
            placeholder="https://..."
          />

          {formData.imagen && (
            <img
              src={formData.imagen}
              alt="preview"
              style={{
                width: '100%',
                maxHeight: '120px',
                objectFit: 'cover',
                borderRadius: '10px',
                marginTop: '8px',
                border: '1px solid var(--rose-200)'
              }}
            />
          )}
        </Field>
          <div className="pf-section">Precios</div>

          <Field label="Precio de compra" required error={errors.precio_compra}>
            <input
              className={`pf-input${errors.precio_compra ? ' error' : ''}`}
              type="number" name="precio_compra"
              value={formData.precio_compra}
              onChange={handleChange}
              step="0.01" min="0" placeholder="0.00"
            />
          </Field>

          <Field label="Precio de venta" required error={errors.precio_venta}>
            <input
              className={`pf-input${errors.precio_venta ? ' error' : ''}`}
              type="number" name="precio_venta"
              value={formData.precio_venta}
              onChange={handleChange}
              step="0.01" min="0" placeholder="0.00"
            />
            {margen !== null && (
              <span className={`pf-hint ${parseFloat(margen) >= 0 ? 'good' : 'bad'}`}>
                {parseFloat(margen) >= 0 ? 'up' : 'down'} Margen: {margen}%
              </span>
            )}
          </Field>

          <div className="pf-section">Stock</div>

          <Field label="Stock actual" required error={errors.stock_actual}>
            <input
              className={`pf-input${errors.stock_actual ? ' error' : ''}`}
              type="number" name="stock_actual"
              value={formData.stock_actual}
              onChange={handleChange}
              min="0" placeholder="0"
            />
          </Field>

          <Field label="Stock minimo" required error={errors.stock_minimo}>
            <input
              className={`pf-input${errors.stock_minimo ? ' error' : ''}`}
              type="number" name="stock_minimo"
              value={formData.stock_minimo}
              onChange={handleChange}
              min="0" placeholder="0"
            />
          </Field>

        </div>
      </div>

      <div className="pf-footer">
        <button className="pf-btn-cancel" onClick={onClose} disabled={loading}>
          Cancelar
        </button>
        <button className="pf-btn-save" onClick={handleSubmit} disabled={loading}>
          {loading && <span className="pf-spinner" />}
          {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear producto'}
        </button>
      </div>
    </>
  );
};

export default ProductForm;