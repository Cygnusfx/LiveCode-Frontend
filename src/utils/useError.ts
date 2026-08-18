// useError.ts
import { useState, useCallback } from "react";

export function useError() {
  const [errorMsg, setErrorState] = useState<string | null>(null);

  const setError = useCallback((msg: string | null) => {
    setErrorState(msg);
    if (msg) {
      console.error("[ERROR] ", msg);
    }
  }, []);

  return { errorMsg, setError };
}
