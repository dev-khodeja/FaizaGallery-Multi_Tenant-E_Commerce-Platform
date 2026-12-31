import { useEffect, useRef, useState } from 'react';
import api, { getCached } from '../api/axios.js';

// Returns the last known data immediately (from the browser cache), then refreshes it.
// While the server is unreachable it keeps retrying in the background.
export default function useStoreData(url, select = (value) => value) {
  const selectRef = useRef(select);
  selectRef.current = select;

  const [data, setData] = useState(() => {
    const cached = url ? getCached(url) : null;
    return cached == null ? null : selectRef.current(cached);
  });
  const [loading, setLoading] = useState(data === null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return undefined;
    let cancelled = false;
    let timer;

    const cached = getCached(url);
    if (cached != null) setData(selectRef.current(cached));

    api
      .get(url)
      .then((response) => {
        if (cancelled) return;
        setData(selectRef.current(response.data));
        setLoading(false);
        if (response.stale) timer = setTimeout(() => setAttempt((n) => n + 1), 6000);
      })
      .catch(() => {
        if (cancelled) return;
        setLoading(false);
        timer = setTimeout(() => setAttempt((n) => n + 1), 6000);
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [url, attempt]);

  return { data, loading };
}
