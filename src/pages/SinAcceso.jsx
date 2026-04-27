import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';

export default function SinAcceso() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Sora', sans-serif",
      background: '#faf9f7',
      marginLeft: 240
    }}>
      <div style={{
        textAlign: 'center',
        background: '#fff',
        border: '1px solid #f4f1ec',
        borderRadius: 24,
        padding: '48px 40px',
        maxWidth: 420
      }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🔒</div>
        <h2 style={{
          fontSize: 22, fontWeight: 800,
          color: '#1c1714', margin: '0 0 8px',
          letterSpacing: '-0.03em'
        }}>Acceso denegado</h2>
        <p style={{ fontSize: 13, color: '#9a9090', margin: '0 0 8px' }}>
          Tu rol <strong style={{ color: '#c96b5f' }}>{user?.rol}</strong> no tiene
          permiso para ver esta página.
        </p>
        <p style={{ fontSize: 12, color: '#b8a898', margin: '0 0 24px' }}>
          Contacta al administrador si crees que esto es un error.
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            background: '#c96b5f', color: '#fff',
            border: 'none', borderRadius: 12,
            padding: '11px 24px',
            fontSize: 13, fontWeight: 700,
            fontFamily: "'Sora', sans-serif",
            cursor: 'pointer'
          }}>
          Volver al inicio
        </button>
      </div>
    </div>
  );
}