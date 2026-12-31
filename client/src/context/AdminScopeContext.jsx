import React, { createContext, useContext, useMemo } from 'react';
import api from '../api/axios.js';

// basePath lets admin pages build correct internal links within the admin console.
const AdminScopeContext = createContext({ basePath: '/admin' });

export function AdminScopeProvider({ basePath = '/admin', children }) {
  return <AdminScopeContext.Provider value={{ basePath }}>{children}</AdminScopeContext.Provider>;
}

export const useAdminScope = () => useContext(AdminScopeContext);

export function useScopedApi() {
  return useMemo(
    () => ({
      get: (url, config = {}) => api.get(url, config),
      post: (url, data, config = {}) => api.post(url, data, config),
      put: (url, data, config = {}) => api.put(url, data, config),
      delete: (url, config = {}) => api.delete(url, config),
    }),
    []
  );
}
