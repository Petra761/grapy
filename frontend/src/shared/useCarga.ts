import { useCallback, useEffect, useState } from 'react';
import { mensajeDeError } from './http';

interface Estado<T> {
  clave: string;
  datos?: T;
  error?: string;
}

/** Carga datos al montar y cuando cambia la clave. */
export function useCarga<T>(clave: string, cargar: () => Promise<T>) {
  const [estado, setEstado] = useState<Estado<T>>({ clave });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    cargar().then(
      (datos) => vigente && setEstado({ clave, datos }),
      (error: unknown) => vigente && setEstado({ clave, error: mensajeDeError(error) }),
    );
    return () => {
      vigente = false;
    };
    // `cargar` se identifica por `clave`
  }, [clave, intento]);

  const reintentar = useCallback(() => {
    setEstado({ clave });
    setIntento((n) => n + 1);
  }, [clave]);

  const reemplazar = useCallback((datos: T) => setEstado({ clave, datos }), [clave]);

  // Evita mostrar datos de otra clave mientras llega la respuesta
  const actual: Estado<T> = estado.clave === clave ? estado : { clave };
  return { datos: actual.datos, error: actual.error, reintentar, reemplazar };
}
