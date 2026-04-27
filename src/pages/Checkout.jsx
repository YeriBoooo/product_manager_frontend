import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaChevronRight, FaChevronLeft, FaCheckCircle,
  FaShoppingBag, FaMapMarkerAlt, FaTruck, FaCreditCard, FaClock,
} from 'react-icons/fa';
import useCartStore from '../stores/cartStore';
import useAuthStore from '../stores/authStore';
import toast from 'react-hot-toast';
import api from '../services/api';

/* ─── Constantes ─────────────────────────────────────────────────────────── */
const RESERVA_TIMEOUT = 15 * 60;

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .ck-root {
    min-height: 100vh;
    background: #faf9f7;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 32px 36px 48px 28px;
  }

  .ck-header { margin-bottom: 32px; }
  .ck-eyebrow {
    font-size: 10.5px; font-weight: 700;
    color: #c96b5f; letter-spacing: 0.1em;
    text-transform: uppercase; margin: 0 0 4px;
  }
  .ck-title {
    font-size: 26px; font-weight: 800;
    color: #1c1714; letter-spacing: -0.04em;
    margin: 0; line-height: 1;
  }

  .ck-steps {
    display: flex; align-items: center; gap: 0;
    margin-bottom: 32px;
    background: #fff; border: 1px solid #f4f1ec;
    border-radius: 16px; padding: 16px 24px; overflow-x: auto;
  }
  .ck-step { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  .ck-step-circle {
    width: 32px; height: 32px; border-radius: 50%;
    border: 2px solid #e8e2d8;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; color: #b8a898;
    background: #fff; transition: all 0.2s; flex-shrink: 0;
  }
  .ck-step-circle.active { border-color: #c96b5f; background: #c96b5f; color: #fff; }
  .ck-step-circle.done   { border-color: #16a34a; background: #16a34a; color: #fff; }
  .ck-step-label { font-size: 12px; font-weight: 600; color: #b8a898; }
  .ck-step-label.active { color: #1c1714; }
  .ck-step-label.done   { color: #16a34a; }
  .ck-step-divider { flex: 1; height: 1px; background: #e8e2d8; margin: 0 12px; min-width: 20px; }

  .ck-body { display: grid; grid-template-columns: 1fr 340px; gap: 24px; align-items: start; }

  .ck-card {
    background: #fff; border: 1px solid #f4f1ec;
    border-radius: 20px; padding: 28px;
  }
  .ck-card-title {
    font-size: 15px; font-weight: 700; color: #1c1714;
    margin: 0 0 20px; display: flex; align-items: center; gap: 8px;
  }

  .ck-field { margin-bottom: 16px; }
  .ck-label {
    display: block; font-size: 11px; font-weight: 600;
    color: #9a9090; text-transform: uppercase;
    letter-spacing: 0.08em; margin-bottom: 6px;
  }
  .ck-input {
    width: 100%; padding: 10px 14px;
    border: 1px solid #e8e2d8; border-radius: 10px;
    font-size: 13px; font-family: 'Sora', sans-serif;
    color: #1c1714; background: #faf9f7;
    outline: none; box-sizing: border-box; transition: border-color 0.15s;
  }
  .ck-input:focus { border-color: #c96b5f; background: #fff; }
  .ck-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .ck-option {
    border: 1px solid #e8e2d8; border-radius: 12px;
    padding: 14px 16px; cursor: pointer; transition: all 0.15s;
    display: flex; align-items: center; gap: 12px; margin-bottom: 10px;
  }
  .ck-option:hover { border-color: #f0d0cb; background: #fdf6f4; }
  .ck-option.selected { border-color: #c96b5f; background: #fdf0ed; }
  .ck-option-radio {
    width: 18px; height: 18px; border-radius: 50%;
    border: 2px solid #e8e2d8;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; transition: all 0.15s;
  }
  .ck-option.selected .ck-option-radio { border-color: #c96b5f; background: #c96b5f; }
  .ck-option-dot { width: 8px; height: 8px; border-radius: 50%; background: #fff; }
  .ck-option-info { flex: 1; }
  .ck-option-name { font-size: 13px; font-weight: 600; color: #1c1714; }
  .ck-option-desc { font-size: 11px; color: #9a9090; margin-top: 2px; }
  .ck-option-price { font-size: 13px; font-weight: 700; color: #c96b5f; }

  .ck-nav { display: flex; justify-content: space-between; margin-top: 24px; gap: 12px; }
  .ck-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 11px 22px; border-radius: 12px;
    font-size: 13px; font-weight: 600; font-family: 'Sora', sans-serif;
    cursor: pointer; transition: all 0.15s; border: none;
  }
  .ck-btn-primary { background: #c96b5f; color: #fff; box-shadow: 0 4px 14px rgba(201,107,95,0.3); }
  .ck-btn-primary:hover:not(:disabled) { background: #b85e53; transform: translateY(-1px); }
  .ck-btn-primary:disabled { background: #d4a5a0; cursor: not-allowed; transform: none; }
  .ck-btn-secondary { background: #fff; color: #6b5f58; border: 1px solid #e8e2d8; }
  .ck-btn-secondary:hover { background: #faf9f7; }
  .ck-btn-ghost {
    background: none; border: none; color: #9a9090;
    font-size: 12px; font-family: 'Sora', sans-serif;
    cursor: pointer; padding: 0; margin-bottom: 16px;
    display: inline-flex; align-items: center; gap: 4px;
  }
  .ck-btn-ghost:hover { color: #1c1714; }

  .ck-summary-item {
    display: flex; justify-content: space-between; align-items: center;
    padding: 10px 0; border-bottom: 1px solid #f4f1ec; font-size: 12.5px;
  }
  .ck-summary-item:last-child { border-bottom: none; }
  .ck-summary-name { color: #6b5f58; }
  .ck-summary-price { font-weight: 700; color: #1c1714; }
  .ck-summary-total { display: flex; justify-content: space-between; padding: 14px 0 0; font-size: 15px; font-weight: 800; color: #1c1714; }

  .ck-success { text-align: center; padding: 48px 24px; }
  .ck-success-icon { font-size: 56px; color: #16a34a; margin-bottom: 16px; }
  .ck-success-title { font-size: 22px; font-weight: 800; color: #1c1714; margin: 0 0 8px; }
  .ck-success-sub { font-size: 13px; color: #9a9090; margin: 0 0 24px; }

  .ck-error-box { background: #fee2e2; border: 1px solid #fecaca; border-radius: 12px; padding: 16px; margin-bottom: 20px; }
  .ck-error-title { font-size: 13px; font-weight: 700; color: #991b1b; margin: 0 0 8px; }
  .ck-error-text { font-size: 12px; color: #7f1d1d; margin: 0; line-height: 1.5; }

  /* ── Usuario autenticado banner ── */
  .ck-auth-banner {
    padding: 14px 16px; background: #f0fdf4;
    border: 1px solid #86efac; border-radius: 12px; margin-bottom: 20px;
  }
  .ck-auth-banner-label {
    font-size: 10px; font-weight: 700; color: #15803d;
    text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 4px;
  }
  .ck-auth-banner-name {
    font-size: 14px; font-weight: 600; color: #14532d; margin: 0;
  }

  /* ── Modo selector (login / registro / invitado) ── */
  .ck-modo-desc {
    font-size: 13px; color: #9a9090; margin: 0 0 16px;
  }

  /* ── Reserva countdown banner ── */
  .ck-reserva-banner {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 16px; border-radius: 12px;
    margin-bottom: 20px; border: 1px solid;
    font-size: 12.5px; font-weight: 600;
    transition: all 0.4s;
  }
  .ck-reserva-banner.ok     { background: #f0fdf4; border-color: #86efac; color: #15803d; }
  .ck-reserva-banner.urgent { background: #fff7ed; border-color: #fdba74; color: #c2410c; animation: ck-pulse 1s ease-in-out infinite; }
  .ck-reserva-banner.expired{ background: #fef2f2; border-color: #fca5a5; color: #b91c1c; }
  .ck-reserva-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .ok      .ck-reserva-dot { background: #22c55e; animation: ck-blink 2s infinite; }
  .urgent  .ck-reserva-dot { background: #f97316; animation: ck-blink 0.6s infinite; }
  .expired .ck-reserva-dot { background: #dc2626; }
  .ck-reserva-time {
    font-size: 14px; font-weight: 800;
    font-variant-numeric: tabular-nums; letter-spacing: 0.04em;
    margin-left: auto;
  }

  @keyframes ck-blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
  @keyframes ck-pulse {
    0%,100%{box-shadow:0 0 0 0 rgba(249,115,22,0.2)}
    50%    {box-shadow:0 0 0 5px rgba(249,115,22,0.05)}
  }

  .ck-reservando {
    display: flex; align-items: center; gap: 8px;
    padding: 10px 16px; border-radius: 12px;
    background: #faf9f7; border: 1px solid #e8e2d8;
    margin-bottom: 20px; font-size: 12px; color: #9a9090;
  }
  @keyframes ck-spin { to { transform: rotate(360deg); } }
  .ck-spinner {
    width: 14px; height: 14px; border: 2px solid #e8e2d8;
    border-top-color: #c96b5f; border-radius: 50%;
    animation: ck-spin 0.7s linear infinite; flex-shrink: 0;
  }

  /* ── Separador con texto ── */
  .ck-divider {
    display: flex; align-items: center; gap: 12px;
    margin: 8px 0 16px; color: #b8a898; font-size: 11px;
  }
  .ck-divider::before, .ck-divider::after {
    content: ''; flex: 1; height: 1px; background: #e8e2d8;
  }
`;

/* ─── Datos estáticos ─────────────────────────────────────────────────────── */
const STEPS = [
  { label: 'Identificación', icon: '👤' },
  { label: 'Dirección',      icon: '📍' },
  { label: 'Envío',          icon: '🚚' },
  { label: 'Pago',           icon: '💳' },
  { label: 'Revisión',       icon: '✅' },
];

const ENVIO_OPTIONS = [
  { id: 'standard', name: 'Envío estándar',   desc: '5-7 días hábiles', precio: 10 },
  { id: 'express',  name: 'Envío express',    desc: '1-2 días hábiles', precio: 25 },
  { id: 'pickup',   name: 'Recojo en tienda', desc: 'Hoy disponible',   precio: 0  },
];

const PAGO_OPTIONS = [
  { id: 'tarjeta',       name: 'Tarjeta de crédito/débito', desc: 'Visa, Mastercard, Amex' },
  { id: 'transferencia', name: 'Transferencia bancaria',    desc: 'BCP, Interbank, BBVA'   },
  { id: 'contraentrega', name: 'Contra entrega',            desc: 'Paga al recibir'         },
];

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const fmtPrice = v =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(v || 0);

const fmtCountdown = secs => {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

/* ─── Banner de reserva ───────────────────────────────────────────────────── */
function ReservaBanner({ secsLeft, expired, urgent, reservando }) {
  if (reservando) {
    return (
      <div className="ck-reservando">
        <div className="ck-spinner" />
        Reservando stock, espera un momento…
      </div>
    );
  }
  const cls   = expired ? 'expired' : urgent ? 'urgent' : 'ok';
  const texto = expired
    ? 'La reserva venció — el stock ya no está garantizado'
    : urgent
    ? 'Tu reserva está por vencer, finaliza pronto'
    : 'Stock reservado para tu pedido';
  return (
    <div className={`ck-reserva-banner ${cls}`}>
      <span className="ck-reserva-dot" />
      <FaClock style={{ fontSize: 12, flexShrink: 0 }} />
      <span>{texto}</span>
      {!expired && <span className="ck-reserva-time">{fmtCountdown(secsLeft)}</span>}
    </div>
  );
}

/* ─── Paso 0: selector de modo cuando NO está autenticado ────────────────── */
function ModoIdentificacion({ form, set, reservando, onContinuar }) {
  const [modo,         setModo]         = useState(null); // null | 'login' | 'registro' | 'invitado'
  const [loginData,    setLoginData]    = useState({ email: '', password: '' });
  const [registroData, setRegistroData] = useState({ nombre: '', email: '', password: '' });
  const [loadingAuth,  setLoadingAuth]  = useState(false);
  const { login } = useAuthStore();

  /* Login inline */
  const handleLogin = async () => {
    if (!loginData.email || !loginData.password)
      return toast.error('Completa email y contraseña');
    setLoadingAuth(true);
    try {
      const res = await api.post('/auth/login', {
        email:    loginData.email,
        password: loginData.password,
      });
      await login(res.data.accessToken, res.data.refreshToken, res.data.user);
      set('nombre',   res.data.user?.nombre || '');
      set('email',    res.data.user?.email  || '');
      set('telefono', res.data.user?.telefono || '');
      toast.success('¡Bienvenido de vuelta!');
      onContinuar();          // reserva stock y avanza al paso 1
    } catch (err) {
      toast.error(err.response?.data?.error || 'Credenciales incorrectas');
    } finally {
      setLoadingAuth(false);
    }
  };

  /* Registro inline */
  const handleRegistro = async () => {
    if (!registroData.nombre || !registroData.email || !registroData.password)
      return toast.error('Completa todos los campos');
    setLoadingAuth(true);
    try {
      const res = await api.post('/auth/register', {
        nombre:   registroData.nombre,
        email:    registroData.email,
        password: registroData.password,
      });
      await login(res.data.accessToken, res.data.refreshToken, res.data.user);
      set('nombre', registroData.nombre);
      set('email',  registroData.email);
      toast.success('¡Cuenta creada exitosamente!');
      onContinuar();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al registrarse');
    } finally {
      setLoadingAuth(false);
    }
  };

  /* ── Selector de modo ── */
  if (!modo) return (
    <div>
      <p className="ck-modo-desc">¿Cómo deseas continuar?</p>
      {[
        { id: 'login',    label: 'Iniciar sesión', desc: 'Ya tengo una cuenta'  },
        { id: 'registro', label: 'Crear cuenta',   desc: 'Quiero registrarme'   },
        { id: 'invitado', label: 'Como invitado',  desc: 'Sin crear cuenta'     },
      ].map(op => (
        <div key={op.id} className="ck-option" onClick={() => setModo(op.id)}>
          <div className="ck-option-radio" />
          <div className="ck-option-info">
            <p className="ck-option-name">{op.label}</p>
            <p className="ck-option-desc">{op.desc}</p>
          </div>
          <FaChevronRight style={{ color: '#b8a898', fontSize: 11 }} />
        </div>
      ))}
    </div>
  );

  /* ── Formulario Login ── */
  if (modo === 'login') return (
    <div>
      <button className="ck-btn-ghost" onClick={() => setModo(null)}>
        ← Volver
      </button>
      <div className="ck-field">
        <label className="ck-label">Email</label>
        <input className="ck-input" type="email"
          value={loginData.email}
          onChange={e => setLoginData(d => ({ ...d, email: e.target.value }))}
          placeholder="tu@email.com" />
      </div>
      <div className="ck-field">
        <label className="ck-label">Contraseña</label>
        <input className="ck-input" type="password"
          value={loginData.password}
          onChange={e => setLoginData(d => ({ ...d, password: e.target.value }))}
          placeholder="••••••••"
          onKeyDown={e => e.key === 'Enter' && handleLogin()} />
      </div>
      <div className="ck-nav">
        <div />
        <button className="ck-btn ck-btn-primary" onClick={handleLogin} disabled={loadingAuth}>
          {loadingAuth ? 'Entrando…' : <>Ingresar <FaChevronRight /></>}
        </button>
      </div>
    </div>
  );

  /* ── Formulario Registro ── */
  if (modo === 'registro') return (
    <div>
      <button className="ck-btn-ghost" onClick={() => setModo(null)}>
        ← Volver
      </button>
      <div className="ck-field">
        <label className="ck-label">Nombre completo</label>
        <input className="ck-input"
          value={registroData.nombre}
          onChange={e => setRegistroData(d => ({ ...d, nombre: e.target.value }))}
          placeholder="Tu nombre completo" />
      </div>
      <div className="ck-field">
        <label className="ck-label">Email</label>
        <input className="ck-input" type="email"
          value={registroData.email}
          onChange={e => setRegistroData(d => ({ ...d, email: e.target.value }))}
          placeholder="tu@email.com" />
      </div>
      <div className="ck-field">
        <label className="ck-label">Contraseña</label>
        <input className="ck-input" type="password"
          value={registroData.password}
          onChange={e => setRegistroData(d => ({ ...d, password: e.target.value }))}
          placeholder="Mínimo 8 caracteres" />
      </div>
      <div className="ck-nav">
        <div />
        <button className="ck-btn ck-btn-primary" onClick={handleRegistro} disabled={loadingAuth}>
          {loadingAuth ? 'Creando cuenta…' : <>Crear cuenta <FaChevronRight /></>}
        </button>
      </div>
    </div>
  );

  /* ── Formulario Invitado (tu form original) ── */
  return (
    <div>
      <button className="ck-btn-ghost" onClick={() => setModo(null)}>
        ← Volver
      </button>
      <div className="ck-field">
        <label className="ck-label">Nombre completo</label>
        <input className="ck-input"
          value={form.nombre}
          onChange={e => set('nombre', e.target.value)}
          placeholder="Tu nombre completo" />
      </div>
      <div className="ck-field">
        <label className="ck-label">Email</label>
        <input className="ck-input" type="email"
          value={form.email}
          onChange={e => set('email', e.target.value)}
          placeholder="tu@email.com" />
      </div>
      <div className="ck-field">
        <label className="ck-label">Teléfono</label>
        <input className="ck-input"
          value={form.telefono}
          onChange={e => set('telefono', e.target.value)}
          placeholder="+51 999 999 999" />
      </div>
      <div className="ck-nav">
        <div />
        <button className="ck-btn ck-btn-primary" onClick={onContinuar} disabled={reservando}>
          {reservando ? 'Reservando…' : <>Continuar <FaChevronRight /></>}
        </button>
      </div>
    </div>
  );
}

/* ─── Componente principal ───────────────────────────────────────────────── */
export default function Checkout() {
  const navigate = useNavigate();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  const autenticado = isAuthenticated(); // llama a la función

  const [step,      setStep]      = useState(0);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState(null);
  const [ordenId,   setOrdenId]   = useState(null);

  /* ── Estado de reserva ── */
  const [reservando, setReservando] = useState(false);
  const [reservaOk,  setReservaOk]  = useState(false);
  const [secsLeft,   setSecsLeft]   = useState(RESERVA_TIMEOUT);
  const [reservaExp, setReservaExp] = useState(false);
  const timerRef = useRef(null);

  const [form, setForm] = useState({
    nombre: '', email: '', telefono: '',
    direccion: '', ciudad: '', departamento: '', codigoPostal: '',
    shippingMethod: 'standard',
    paymentMethod:  'contraentrega',
    cardNumber: '', cardholderName: '', expiryMonth: '', expiryYear: '', cvv: '',
  });

  /* Si el usuario está logueado, prellenar form con sus datos */
  useEffect(() => {
    if (autenticado && user) {
      setForm(f => ({
        ...f,
        nombre:   user.nombre   || f.nombre,
        email:    user.email    || f.email,
        telefono: user.telefono || f.telefono,
      }));
    }
  }, [autenticado, user]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const costoEnvio = ENVIO_OPTIONS.find(o => o.id === form.shippingMethod)?.precio || 0;
  const subtotal   = getTotalPrice();
  const total      = subtotal + costoEnvio;

  /* ── Liberar reserva en backend ── */
  const liberarReserva = useCallback(async () => {
    try { await api.delete('/cart/reservar-stock'); } catch { /* silencioso */ }
  }, []);

  /* ── Iniciar countdown ── */
  const iniciarCountdown = useCallback(() => {
    setSecsLeft(RESERVA_TIMEOUT);
    setReservaExp(false);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setReservaExp(true);
          setReservaOk(false);
          toast.error('⏱ La reserva de stock venció. Verifica disponibilidad antes de confirmar.', { duration: 6000 });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  /* ── Limpiar timer al desmontar ── */
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      if (reservaOk) liberarReserva();
    };
    // eslint-disable-next-line
  }, []);

  /* ── Reservar stock y avanzar al paso 1 ── */
  const handleReservarYContinuar = async () => {
    if (!form.nombre || !form.email) return toast.error('Completa nombre y email');
    setReservando(true);
    try {
      await api.post('/cart/reservar-stock');
      setReservaOk(true);
      iniciarCountdown();
      toast.success('Stock reservado por 15 minutos');
      setStep(1);
    } catch (err) {
      const msg = err.response?.data?.error || 'No se pudo reservar el stock';
      toast.error(msg);
      if (err.response?.data?.details) {
        const detalles = err.response.data.details;
        const lista = Array.isArray(detalles)
          ? detalles.map(d => `• ${d.nombre}: quedan ${d.disponible}, pediste ${d.cantidad}`).join('\n')
          : JSON.stringify(detalles);
        setError(`Stock insuficiente:\n${lista}`);
      }
    } finally {
      setReservando(false);
    }
  };

  const nextStep = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  /* ── Confirmar pedido ── */
  const handleCheckout = async () => {
    if (reservaExp) return toast.error('La reserva venció. Vuelve al inicio del checkout para renovarla.');
    setLoading(true);
    setError(null);
    try {
      if (!items || items.length === 0) throw new Error('El carrito está vacío');
      const payload = {
        items: items.map(item => ({ id: item.id, nombre: item.nombre, cantidad: item.cantidad })),
        shippingAddress: {
          nombre:       form.nombre.trim(),
          email:        form.email.trim(),
          telefono:     form.telefono.trim(),
          direccion:    form.direccion.trim(),
          ciudad:       form.ciudad.trim(),
          departamento: form.departamento.trim(),
          codigoPostal: form.codigoPostal.trim(),
        },
        shippingMethod: form.shippingMethod,
        paymentMethod:
          form.paymentMethod === 'tarjeta'       ? 'credit_card'   :
          form.paymentMethod === 'transferencia' ? 'bank_transfer' :
          'cash_on_delivery',
        paymentDetails: form.paymentMethod === 'tarjeta' ? {
          cardNumber:     form.cardNumber.replace(/\s/g, ''),
          expiryMonth:    parseInt(form.expiryMonth),
          expiryYear:     parseInt(form.expiryYear),
          cvv:            form.cvv,
          cardholderName: form.cardholderName.trim().toUpperCase(),
        } : null,
      };
      const res = await api.post('/cart/checkout', payload);
      clearInterval(timerRef.current);
      setOrdenId(res.data.order_id || res.data.id || 'OK');
      clearCart();
      setStep(5);
      toast.success('¡Pedido confirmado!');
    } catch (err) {
      if (err.response?.data?.details) {
        const details = err.response.data.details;
        const detailsText = Array.isArray(details) ? details.join('\n') : JSON.stringify(details, null, 2);
        setError(`${err.response.data.error}\n${detailsText}`);
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError(err.message || 'Error al procesar el pedido');
      }
      toast.error('Error en el checkout');
    } finally {
      setLoading(false);
    }
  };

  const urgent = !reservaExp && secsLeft <= 5 * 60;

  /* ── Resumen lateral ── */
  const Resumen = () => (
    <div className="ck-card">
      <p className="ck-card-title"><FaShoppingBag /> Resumen del pedido</p>
      {items && items.length > 0 ? (
        <>
          {items.map(item => (
            <div className="ck-summary-item" key={item.id}>
              <span className="ck-summary-name">
                {item.nombre} <span style={{ color: '#b8a898' }}>x{item.cantidad}</span>
              </span>
              <span className="ck-summary-price">
                {fmtPrice(parseFloat(item.precio_venta) * item.cantidad)}
              </span>
            </div>
          ))}
          <div className="ck-summary-item">
            <span className="ck-summary-name">Envío</span>
            <span className="ck-summary-price">{costoEnvio === 0 ? 'Gratis' : fmtPrice(costoEnvio)}</span>
          </div>
          <div className="ck-summary-total">
            <span>Total</span>
            <span>{fmtPrice(total)}</span>
          </div>
        </>
      ) : (
        <p style={{ color: '#9a9090', fontSize: '12px' }}>No hay items en el carrito</p>
      )}
    </div>
  );

  /* ── Pantalla de éxito ── */
  if (step === 5) {
    return (
      <>
        <style>{CSS}</style>
        <div className="ck-root">
          <div className="ck-card" style={{ maxWidth: 480, margin: '80px auto' }}>
            <div className="ck-success">
              <div className="ck-success-icon"><FaCheckCircle /></div>
              <h2 className="ck-success-title">¡Pedido confirmado!</h2>
              <p className="ck-success-sub">
                Tu orden #{ordenId} fue procesada exitosamente.<br />
                Recibirás una confirmación pronto.
              </p>
              <button className="ck-btn ck-btn-primary" onClick={() => navigate('/products')}>
                Seguir comprando
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ─────────────────────────────────────────────────────────────────────── */
  return (
    <>
      <style>{CSS}</style>
      <div className="ck-root">

        {/* Header */}
        <div className="ck-header">
          <p className="ck-eyebrow">✦ Compra</p>
          <h1 className="ck-title">Checkout</h1>
        </div>

        {/* Steps */}
        <div className="ck-steps">
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div className="ck-step">
                <div className={`ck-step-circle ${i === step ? 'active' : i < step ? 'done' : ''}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={`ck-step-label ${i === step ? 'active' : i < step ? 'done' : ''}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && <div className="ck-step-divider" />}
            </React.Fragment>
          ))}
        </div>

        <div className="ck-body">
          <div>

            {/* ════════════════════════════════════════════════════════════
                PASO 0 — Identificación
                ════════════════════════════════════════════════════════════ */}
            {step === 0 && (
              <div className="ck-card">
                <p className="ck-card-title">👤 Identificación</p>

                {error && (
                  <div className="ck-error-box">
                    <p className="ck-error-title">❌ Stock insuficiente</p>
                      <p className="ck-error-text">
                        {error.split('\n').map((line, i) => <span key={i} style={{display:'block'}}>{line}</span>)}
                      </p>
                  </div>
                )}

                {/* ── Caso A: ya está logueado ── */}
{autenticado ? (
  <div>
    <div className="ck-auth-banner">
      <p className="ck-auth-banner-label">Comprando como</p>
      <p className="ck-auth-banner-name">
        {user?.nombre}&nbsp;&nbsp;·&nbsp;&nbsp;{user?.email}
      </p>
    </div>

    {/* ✅ Campo teléfono para usuarios autenticados */}
    <div className="ck-field">
      <label className="ck-label">Teléfono</label>
      <input
        className="ck-input"
        value={form.telefono}
        onChange={e => set('telefono', e.target.value)}
        placeholder="+51 999 999 999"
      />
    </div>

    <div className="ck-nav">
      <div />
      <button
        className="ck-btn ck-btn-primary"
        onClick={handleReservarYContinuar}
        disabled={reservando}
      >
        {reservando ? 'Reservando…' : <>Continuar <FaChevronRight /></>}
      </button>
    </div>
  </div>

                ) : (
                  /* ── Caso B: NO logueado → selector de modo ── */
                  <ModoIdentificacion
                    form={form}
                    set={set}
                    reservando={reservando}
                    onContinuar={handleReservarYContinuar}
                  />
                )}
              </div>
            )}

            {/* Banner de reserva (pasos 1-4) */}
            {step >= 1 && (
              <ReservaBanner
                secsLeft={secsLeft}
                expired={reservaExp}
                urgent={urgent}
                reservando={reservando}
              />
            )}

            {/* ════════════════════════════════════════════════════════════
                PASO 1 — Dirección de envío
                ════════════════════════════════════════════════════════════ */}
            {step === 1 && (
              <div className="ck-card">
                <p className="ck-card-title"><FaMapMarkerAlt /> Dirección de envío</p>
                <div className="ck-field">
                  <label className="ck-label">Dirección</label>
                  <input className="ck-input" value={form.direccion}
                    onChange={e => set('direccion', e.target.value)} placeholder="Av. Principal 123" />
                </div>
                <div className="ck-grid-2">
                  <div className="ck-field">
                    <label className="ck-label">Ciudad</label>
                    <input className="ck-input" value={form.ciudad}
                      onChange={e => set('ciudad', e.target.value)} placeholder="Trujillo" />
                  </div>
                  <div className="ck-field">
                    <label className="ck-label">Departamento</label>
                    <input className="ck-input" value={form.departamento}
                      onChange={e => set('departamento', e.target.value)} placeholder="La Libertad" />
                  </div>
                </div>
                <div className="ck-field">
                  <label className="ck-label">Código postal</label>
                  <input className="ck-input" value={form.codigoPostal}
                    onChange={e => set('codigoPostal', e.target.value)} placeholder="13001" />
                </div>
                <div className="ck-nav">
                  <button className="ck-btn ck-btn-secondary" onClick={prevStep}><FaChevronLeft /> Atrás</button>
                  <button className="ck-btn ck-btn-primary" onClick={() => {
                    if (!form.direccion || !form.ciudad) return toast.error('Completa la dirección');
                    nextStep();
                  }}>
                    Continuar <FaChevronRight />
                  </button>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                PASO 2 — Método de envío
                ════════════════════════════════════════════════════════════ */}
            {step === 2 && (
              <div className="ck-card">
                <p className="ck-card-title"><FaTruck /> Método de envío</p>
                {ENVIO_OPTIONS.map(op => (
                  <div key={op.id}
                    className={`ck-option ${form.shippingMethod === op.id ? 'selected' : ''}`}
                    onClick={() => set('shippingMethod', op.id)}>
                    <div className="ck-option-radio">
                      {form.shippingMethod === op.id && <div className="ck-option-dot" />}
                    </div>
                    <div className="ck-option-info">
                      <p className="ck-option-name">{op.name}</p>
                      <p className="ck-option-desc">{op.desc}</p>
                    </div>
                    <span className="ck-option-price">{op.precio === 0 ? 'Gratis' : fmtPrice(op.precio)}</span>
                  </div>
                ))}
                <div className="ck-nav">
                  <button className="ck-btn ck-btn-secondary" onClick={prevStep}><FaChevronLeft /> Atrás</button>
                  <button className="ck-btn ck-btn-primary" onClick={nextStep}>Continuar <FaChevronRight /></button>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                PASO 3 — Método de pago
                ════════════════════════════════════════════════════════════ */}
            {step === 3 && (
              <div className="ck-card">
                <p className="ck-card-title"><FaCreditCard /> Método de pago</p>
                {PAGO_OPTIONS.map(op => (
                  <div key={op.id}
                    className={`ck-option ${form.paymentMethod === op.id ? 'selected' : ''}`}
                    onClick={() => set('paymentMethod', op.id)}>
                    <div className="ck-option-radio">
                      {form.paymentMethod === op.id && <div className="ck-option-dot" />}
                    </div>
                    <div className="ck-option-info">
                      <p className="ck-option-name">{op.name}</p>
                      <p className="ck-option-desc">{op.desc}</p>
                    </div>
                  </div>
                ))}
                {form.paymentMethod === 'tarjeta' && (
                  <div style={{ marginTop: 16, padding: 16, background: '#faf9f7', borderRadius: 12, border: '1px solid #f4f1ec' }}>
                    <div className="ck-field">
                      <label className="ck-label">Número de tarjeta</label>
                      <input className="ck-input" value={form.cardNumber}
                        onChange={e => {
                          const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                          set('cardNumber', val);
                        }}
                        placeholder="4111 1111 1111 1111" maxLength={19} />
                    </div>
                    <div className="ck-field">
                      <label className="ck-label">Nombre en tarjeta</label>
                      <input className="ck-input" value={form.cardholderName}
                        onChange={e => set('cardholderName', e.target.value)} placeholder="TU NOMBRE" />
                    </div>
                    <div className="ck-grid-2">
                      <div className="ck-field">
                        <label className="ck-label">Mes</label>
                        <select className="ck-input" value={form.expiryMonth}
                          onChange={e => set('expiryMonth', e.target.value)}>
                          <option value="">Mes</option>
                          {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                            <option key={m} value={m}>{String(m).padStart(2,'0')}</option>
                          ))}
                        </select>
                      </div>
                      <div className="ck-field">
                        <label className="ck-label">Año</label>
                        <select className="ck-input" value={form.expiryYear}
                          onChange={e => set('expiryYear', e.target.value)}>
                          <option value="">Año</option>
                          {[2025,2026,2027,2028,2029,2030].map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="ck-field">
                      <label className="ck-label">CVV</label>
                      <input className="ck-input" value={form.cvv}
                        onChange={e => set('cvv', e.target.value.replace(/\D/g,'').slice(0,3))}
                        placeholder="123" maxLength={3} type="password" />
                    </div>
                  </div>
                )}
                <div className="ck-nav">
                  <button className="ck-btn ck-btn-secondary" onClick={prevStep}><FaChevronLeft /> Atrás</button>
                  <button className="ck-btn ck-btn-primary" onClick={nextStep}>Continuar <FaChevronRight /></button>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════
                PASO 4 — Revisión
                ════════════════════════════════════════════════════════════ */}
            {step === 4 && (
              <div className="ck-card">
                <p className="ck-card-title">✅ Revisión del pedido</p>

                {error && (
                  <div className="ck-error-box">
                    <p className="ck-error-title">❌ Error</p>
                    <p className="ck-error-text">
                      {typeof error === 'string'
                        ? error.split('\n').map((line, i) => <div key={i}>{line}</div>)
                        : error}
                    </p>
                  </div>
                )}

                <div style={{ marginBottom: 16, padding: 14, background: '#faf9f7', borderRadius: 12, border: '1px solid #f4f1ec' }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#9a9090', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>Datos personales</p>
                  <p style={{ fontSize: 13, color: '#1c1714', margin: 0 }}>{form.nombre} · {form.email} · {form.telefono}</p>
                </div>

                <div style={{ marginBottom: 16, padding: 14, background: '#faf9f7', borderRadius: 12, border: '1px solid #f4f1ec' }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#9a9090', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>Dirección de envío</p>
                  <p style={{ fontSize: 13, color: '#1c1714', margin: 0 }}>{form.direccion}, {form.ciudad}, {form.departamento} {form.codigoPostal}</p>
                </div>

                <div style={{ marginBottom: 16, padding: 14, background: '#faf9f7', borderRadius: 12, border: '1px solid #f4f1ec' }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#9a9090', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>Método de envío & pago</p>
                  <p style={{ fontSize: 13, color: '#1c1714', margin: 0 }}>
                    {ENVIO_OPTIONS.find(o => o.id === form.shippingMethod)?.name} · {PAGO_OPTIONS.find(o => o.id === form.paymentMethod)?.name}
                  </p>
                </div>

                <div className="ck-nav">
                  <button className="ck-btn ck-btn-secondary" onClick={prevStep}><FaChevronLeft /> Atrás</button>
                  <button
                    className="ck-btn ck-btn-primary"
                    onClick={handleCheckout}
                    disabled={loading || reservaExp}
                    title={reservaExp ? 'La reserva venció, reinicia el checkout' : ''}
                  >
                    {loading ? 'Procesando...' : reservaExp ? '⏱ Reserva vencida' : '✓ Confirmar pedido'}
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Resumen lateral */}
          <Resumen />
        </div>
      </div>
    </>
  );
}