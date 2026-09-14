import React, { createContext, useContext, useMemo, useState, useCallback } from "react";
import { DEFAULT_FILTERS, countActiveFilters, filterPoints, toggleQuickMode } from "../utils/filterPoints";
import { estimateCharge } from "../utils/charging";
import { CHARGING_POINTS } from "../data/mockData";
import { useSettings } from "./SettingsContext";
import { useReviews } from "./ReviewsContext";

// Estado de filtros compartilhado entre o Mapa e a Busca — ao aplicar um
// filtro em qualquer uma das telas, a outra reflete o mesmo resultado.
// Na Etapa 3 o contexto também cruza os filtros com o perfil do carro
// (compatibilidade, tempo de recarga) e com as avaliações (nota mínima,
// ordenação por FluiScore). Continua sendo um Context simples: o app ainda
// não tem volume de estado que justifique Redux/Zustand.
const FiltersContext = createContext(null);

export function FiltersProvider({ children }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { vehicle, batteryPct, targetPct } = useSettings();
  const { summaries } = useReviews();

  const clearFilters = useCallback(() => setFilters((prev) => ({ ...DEFAULT_FILTERS, query: prev.query })), []);
  const applyQuickMode = useCallback((modeId) => setFilters((prev) => toggleQuickMode(prev, modeId)), []);

  const estimates = useMemo(() => {
    const result = {};
    CHARGING_POINTS.forEach((p) => {
      const estimate = estimateCharge(p, vehicle, batteryPct, targetPct);
      if (estimate?.compatible) result[p.id] = estimate;
    });
    return result;
  }, [vehicle, batteryPct, targetPct]);

  const filteredPoints = useMemo(
    () => filterPoints(CHARGING_POINTS, filters, { vehicle, summaries, estimates }),
    [filters, vehicle, summaries, estimates],
  );
  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const value = useMemo(
    () => ({
      filters,
      setFilters,
      clearFilters,
      applyQuickMode,
      filteredPoints,
      activeFilterCount,
      estimates,
      totalPoints: CHARGING_POINTS.length,
    }),
    [filters, clearFilters, applyQuickMode, filteredPoints, activeFilterCount, estimates],
  );

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error("useFilters precisa estar dentro de <FiltersProvider>");
  return ctx;
}
