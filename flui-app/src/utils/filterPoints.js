import { POWER_BANDS, QUICK_MODES } from "../data/mockData";
import { isOpen24h, isOpenNow } from "./hours";
import { isPointCompatible, maxPower } from "./charging";

export const DEFAULT_FILTERS = {
  query: "",
  connectorTypes: [], // ids de CONNECTOR_TYPES
  powerBands: [], // ids de POWER_BANDS
  amenities: [], // ids de AMENITIES
  hours: "any", // "any" | "open24h" | "openNow"
  onlyAvailable: false, // só pontos com status "disponível"
  compatibleOnly: false, // só pontos com conector do carro do perfil
  minRating: 0, // 0 | 3 | 4 | 4.5 (média de estrelas)
  maxPrice: null, // null | R$/kWh
  sortBy: "distance", // "distance" | "chargeTime" | "price" | "rating"
};

function matchesPowerBand(point, bandIds) {
  if (bandIds.length === 0) return true;
  const bands = POWER_BANDS.filter((b) => bandIds.includes(b.id));
  return point.connectors.some((connector) =>
    bands.some((band) => connector.powerKw >= band.min && connector.powerKw <= band.max),
  );
}

function matchesConnectorTypes(point, typeIds) {
  if (typeIds.length === 0) return true;
  return point.connectors.some((c) => typeIds.includes(c.type));
}

function matchesAmenities(point, amenityIds) {
  if (amenityIds.length === 0) return true;
  return amenityIds.every((id) => point.amenities.includes(id));
}

function matchesHours(point, hoursMode) {
  if (hoursMode === "open24h") return isOpen24h(point.operatingHours);
  if (hoursMode === "openNow") return isOpenNow(point.operatingHours);
  return true;
}

// marcas de acento (faixa Unicode U+0300–U+036F) após normalize("NFD")
const DIACRITICS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, "g");

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(DIACRITICS, "");
}

// Busca tolerante a acentos ("sao paulo" encontra "São Paulo") e que
// também considera operador e comodidades.
function matchesQuery(point, query) {
  if (!query.trim()) return true;
  const q = normalize(query.trim());
  return [point.name, point.address, point.operator].some((field) => normalize(field).includes(q));
}

/**
 * @param points lista de pontos
 * @param filters filtros ativos
 * @param ctx { vehicle, summaries: {[pointId]: summary}, estimates: {[pointId]: estimate} }
 */
export function filterPoints(points, filters, ctx = {}) {
  const { vehicle, summaries = {}, estimates = {} } = ctx;

  const result = points
    .filter((p) => matchesQuery(p, filters.query))
    .filter((p) => matchesConnectorTypes(p, filters.connectorTypes))
    .filter((p) => matchesPowerBand(p, filters.powerBands))
    .filter((p) => matchesAmenities(p, filters.amenities))
    .filter((p) => matchesHours(p, filters.hours))
    .filter((p) => !filters.onlyAvailable || p.status === "available")
    .filter((p) => !filters.compatibleOnly || isPointCompatible(vehicle, p))
    .filter((p) => !filters.minRating || (summaries[p.id]?.average || 0) >= filters.minRating)
    .filter((p) => filters.maxPrice == null || p.pricePerKwh <= filters.maxPrice);

  const byDistance = (a, b) => a.distanceKm - b.distanceKm;
  const sorters = {
    distance: byDistance,
    price: (a, b) => a.pricePerKwh - b.pricePerKwh || byDistance(a, b),
    rating: (a, b) => (summaries[b.id]?.score || 0) - (summaries[a.id]?.score || 0) || byDistance(a, b),
    chargeTime: (a, b) => {
      const ta = estimates[a.id]?.minutes;
      const tb = estimates[b.id]?.minutes;
      if (ta != null && tb != null) return ta - tb || byDistance(a, b);
      if (ta != null) return -1;
      if (tb != null) return 1;
      // sem carro no perfil: usa a potência máxima como aproximação
      return maxPower(b) - maxPower(a) || byDistance(a, b);
    },
  };

  return result.sort(sorters[filters.sortBy] || byDistance);
}

export function countActiveFilters(filters) {
  return (
    filters.connectorTypes.length +
    filters.powerBands.length +
    filters.amenities.length +
    (filters.hours !== "any" ? 1 : 0) +
    (filters.onlyAvailable ? 1 : 0) +
    (filters.compatibleOnly ? 1 : 0) +
    (filters.minRating ? 1 : 0) +
    (filters.maxPrice != null ? 1 : 0)
  );
}

const sameValue = (a, b) =>
  Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((v) => b.includes(v)) : a === b;

export function isQuickModeActive(filters, mode) {
  return Object.entries(mode.patch).every(([key, value]) => sameValue(filters[key], value));
}

// Liga/desliga um modo rápido. Ao desligar, só as chaves daquele modo
// voltam ao padrão — os demais filtros do usuário são preservados.
export function toggleQuickMode(filters, modeId) {
  const mode = QUICK_MODES.find((m) => m.id === modeId);
  if (!mode) return filters;
  if (isQuickModeActive(filters, mode)) {
    const reset = {};
    Object.keys(mode.patch).forEach((key) => {
      reset[key] = DEFAULT_FILTERS[key];
    });
    return { ...filters, ...reset };
  }
  return { ...filters, ...mode.patch };
}

export default filterPoints;
