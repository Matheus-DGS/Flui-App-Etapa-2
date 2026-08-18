import React, { createContext, useContext, useMemo, useState, useCallback } from "react";
import { DEFAULT_FILTERS, countActiveFilters, filterPoints } from "../utils/filterPoints";
import { CHARGING_POINTS } from "../data/mockData";

// Estado de filtros compartilhado entre o Mapa e a Busca — ao aplicar um
// filtro em qualquer uma das telas, a outra reflete o mesmo resultado.
// Decisão arquitetural: um Context simples resolve bem esse escopo (duas
// telas, um único conjunto de filtros); um estado global mais pesado
// (Redux/Zustand) seria over-engineering para o tamanho do app nesta etapa.
const FiltersContext = createContext(null);

export function FiltersProvider({ children }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const clearFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const filteredPoints = useMemo(() => filterPoints(CHARGING_POINTS, filters), [filters]);
  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const value = useMemo(
    () => ({ filters, setFilters, clearFilters, filteredPoints, activeFilterCount }),
    [filters, filteredPoints, activeFilterCount]
  );

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error("useFilters precisa estar dentro de <FiltersProvider>");
  return ctx;
}
