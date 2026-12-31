import { useEffect, useState } from 'react';
import { useScopedApi } from '../context/AdminScopeContext.jsx';

// Fetches the authenticated admin's organization for the admin console.
export default function useAdminOrganization() {
  const api = useScopedApi();
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get('/organization')
      .then(({ data }) => {
        if (!cancelled) setOrganization(data);
      })
      .catch(() => {
        if (!cancelled) setOrganization(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api.get]);

  return { organization, loading };
}
