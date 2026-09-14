import React, { createContext, useCallback, useContext, useMemo } from "react";
import usePersistedState from "../utils/usePersistedState";

// Favoritos persistidos no aparelho. Guarda também a data em que o ponto
// foi favoritado, para ordenar do mais recente e permitir "desfazer".
const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = usePersistedState("favorites", []); // [{ pointId, addedAt }]

  const isFavorite = useCallback((pointId) => favorites.some((f) => f.pointId === pointId), [favorites]);

  const addFavorite = useCallback(
    (pointId, addedAt = new Date().toISOString()) =>
      setFavorites((prev) => (prev.some((f) => f.pointId === pointId) ? prev : [{ pointId, addedAt }, ...prev])),
    [setFavorites],
  );

  const removeFavorite = useCallback(
    (pointId) => setFavorites((prev) => prev.filter((f) => f.pointId !== pointId)),
    [setFavorites],
  );

  // Devolve o novo estado (true = agora é favorito)
  const toggleFavorite = useCallback(
    (pointId) => {
      const willAdd = !favorites.some((f) => f.pointId === pointId);
      if (willAdd) addFavorite(pointId);
      else removeFavorite(pointId);
      return willAdd;
    },
    [favorites, addFavorite, removeFavorite],
  );

  const value = useMemo(
    () => ({ favorites, isFavorite, addFavorite, removeFavorite, toggleFavorite }),
    [favorites, isFavorite, addFavorite, removeFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites precisa estar dentro de <FavoritesProvider>");
  return ctx;
}
