import React, { createContext, useCallback, useContext, useMemo } from "react";
import usePersistedState from "../utils/usePersistedState";

// Histórico de uso do motorista: pontos visualizados, rotas traçadas,
// avaliações publicadas e buscas recentes. Tudo fica só no aparelho.
//
// Visualizações repetidas do mesmo ponto em menos de 30 min viram um único
// registro (atualizado), para o histórico não encher de duplicatas quando
// a pessoa entra e sai da ficha várias vezes comparando pontos.

export const HISTORY_TYPES = {
  view: { id: "view", label: "Visualizou", icon: "eye-outline" },
  route: { id: "route", label: "Traçou rota", icon: "navigation-variant-outline" },
  review: { id: "review", label: "Avaliou", icon: "star-outline" },
};

const MAX_EVENTS = 150;
const MAX_SEARCHES = 6;
const DEDUPE_WINDOW_MS = 30 * 60 * 1000;

const HistoryContext = createContext(null);

export function HistoryProvider({ children }) {
  const [events, setEvents] = usePersistedState("history", []); // [{ id, type, pointId, at, meta }]
  const [recentSearches, setRecentSearches] = usePersistedState("recentSearches", []);

  const logEvent = useCallback(
    (type, pointId, meta) => {
      const now = new Date();
      setEvents((prev) => {
        const last = prev[0];
        if (
          type === "view" &&
          last &&
          last.type === "view" &&
          last.pointId === pointId &&
          now - new Date(last.at) < DEDUPE_WINDOW_MS
        ) {
          return [{ ...last, at: now.toISOString() }, ...prev.slice(1)];
        }
        const event = {
          id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
          type,
          pointId,
          at: now.toISOString(),
          meta,
        };
        return [event, ...prev].slice(0, MAX_EVENTS);
      });
    },
    [setEvents],
  );

  const removeEvent = useCallback((id) => setEvents((prev) => prev.filter((e) => e.id !== id)), [setEvents]);
  const restoreEvents = useCallback((list) => setEvents(list), [setEvents]);
  const clearHistory = useCallback(() => setEvents([]), [setEvents]);

  const addRecentSearch = useCallback(
    (query) => {
      const q = query.trim();
      if (q.length < 2) return;
      setRecentSearches((prev) =>
        [q, ...prev.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, MAX_SEARCHES),
      );
    },
    [setRecentSearches],
  );
  const clearRecentSearches = useCallback(() => setRecentSearches([]), [setRecentSearches]);

  const value = useMemo(
    () => ({
      events,
      logEvent,
      removeEvent,
      restoreEvents,
      clearHistory,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
    }),
    [events, logEvent, removeEvent, restoreEvents, clearHistory, recentSearches, addRecentSearch, clearRecentSearches],
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useHistory precisa estar dentro de <HistoryProvider>");
  return ctx;
}
