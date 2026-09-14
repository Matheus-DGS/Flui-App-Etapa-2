import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "@flui:v3:";

// useState que sobrevive ao fechamento do app (AsyncStorage no celular,
// localStorage na pré-visualização web). Devolve [valor, setValor, pronto].
// `pronto` indica que o valor salvo já foi lido — evita a tela "piscar"
// com o valor padrão antes de mostrar o valor salvo.
export default function usePersistedState(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(PREFIX + key)
      .then((raw) => {
        if (!mounted) return;
        if (raw != null) {
          try {
            setValue(JSON.parse(raw));
          } catch {
            // valor corrompido: mantém o padrão
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [key]);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(PREFIX + key, JSON.stringify(value)).catch(() => {});
  }, [key, value]);

  const set = useCallback((next) => setValue(next), []);

  return [value, set, ready];
}
