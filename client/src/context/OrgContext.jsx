import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import api from '../api/axios.js';
import { generateColorRamp } from '../utils/colorRamp.js';

const OrgContext = createContext(null);

// previewSlug is set only when browsing the optional /store/:orgSlug preview path;
// otherwise this resolves whichever org is "current" for this deployment (by hostname,
// falling back to DEFAULT_ORG_SLUG on the backend) so the plain site (/, /products, ...)
// behaves like a normal single-store e-commerce site.
export function OrgProvider({ previewSlug, children }) {
  const cacheKey = `shoppiyo_org_${previewSlug || window.location.hostname || 'current'}`;
  const [organization, setOrganization] = useState(() => {
    try {
      const cached = localStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => !organization);
  const [notFound, setNotFound] = useState(false);
  const [serverUnavailable, setServerUnavailable] = useState(false);
  const wrapperRef = useRef(null);

  const apiBase = previewSlug ? `/public/${previewSlug}` : '/store';
  const routeBase = previewSlug ? `/store/${previewSlug}` : '';

  useEffect(() => {
    let cancelled = false;
    let retryTimer;

    setLoading(true);
    setNotFound(false);
    setServerUnavailable(false);

    const loadOrganization = () => {
      api
        .get(`${apiBase}/organization`)
        .then(({ data }) => {
          if (cancelled) return;
          setOrganization(data);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(data));
          } catch {
            // storage unavailable
          }
          setServerUnavailable(false);
        })
        .catch((error) => {
          if (cancelled) return;

          if (error.response?.status === 404) {
            setNotFound(true);
          } else {
            setServerUnavailable(true);
            retryTimer = window.setTimeout(loadOrganization, 5000);
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    loadOrganization();

    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
    };
  }, [apiBase, cacheKey]);

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || !organization) return;

    const brandRamp = generateColorRamp(organization.theme?.primary);
    const accentRamp = generateColorRamp(organization.theme?.secondary);

    Object.entries(brandRamp).forEach(([stop, rgb]) => node.style.setProperty(`--brand-${stop}`, rgb));
    Object.entries(accentRamp).forEach(([stop, rgb]) => node.style.setProperty(`--accent-${stop}`, rgb));
  }, [organization]);

  useEffect(() => {
    if (organization?.name) document.title = `${organization.name} | Clothing & Apparel`;
  }, [organization?.name]);

  return (
    <OrgContext.Provider
      value={{
        organization,
        orgSlug: organization?.slug,
        apiBase,
        routeBase,
        loading,
        notFound,
        serverUnavailable,
      }}
    >
      <div ref={wrapperRef} className="contents">
        {children}
      </div>
    </OrgContext.Provider>
  );
}

export const useOrg = () => useContext(OrgContext);
