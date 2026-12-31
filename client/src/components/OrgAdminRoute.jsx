import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AdminScopeProvider } from '../context/AdminScopeContext.jsx';
import Loader from './Loader.jsx';

export default function OrgAdminRoute() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (user.role !== 'org_admin') return <Navigate to="/admin/login" replace />;

  return (
    <AdminScopeProvider basePath="/admin">
      <Outlet />
    </AdminScopeProvider>
  );
}
