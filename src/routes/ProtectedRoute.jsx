import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';

export default function ProtectedRoute({ children, roles }) {
  const { user, token } = useAuthStore();

  // Si no hay token, redirige al login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Si se especifican roles y el usuario no tiene el rol requerido
  if (roles && roles.length > 0 && !roles.includes(user?.rol)) {
    // Admin siempre tiene acceso
    if (user?.rol === 'admin') return children;
    return <Navigate to="/sin-acceso" replace />;
  }

  return children;
}