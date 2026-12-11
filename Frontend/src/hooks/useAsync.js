import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "../utils/validators";

/**
 * Manage loading, error, and data state for imperative or mount-time async calls.
 */
export function useAsync(asyncFn, { immediate = false } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(immediate);
  const isMountedRef = useRef(true);
  const fnRef = useRef(asyncFn);

  useEffect(() => {
    fnRef.current = asyncFn;
  }, [asyncFn]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const execute = useCallback(async (...args) => {
    if (isMountedRef.current) {
      setIsLoading(true);
      setError(null);
    }

    try {
      const result = await fnRef.current(...args);
      if (isMountedRef.current) {
        setData(result);
      }
      return result;
    } catch (err) {
      const message = getApiErrorMessage(err);
      if (isMountedRef.current) {
        setError(message);
      }
      throw err;
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (immediate) {
      execute().catch(() => {});
    }
  }, [immediate, execute]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { data, setData, error, setError, isLoading, execute, reset };
}
