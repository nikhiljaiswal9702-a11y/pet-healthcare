import { useCallback, useEffect, useState } from 'react';
import { errMsg } from '../utils/format';

// Runs an axios request function and tracks data / loading / error. `meta` is the raw response body.
export default function useFetch(fn, deps = []) {
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(async (silent) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fn();
      setData(res.data.data);
      setMeta(res.data);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => { run(); }, [run]);
  return { data, meta, loading, error, reload: () => run(true), setData };
}
