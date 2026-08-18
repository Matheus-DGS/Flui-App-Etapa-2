import { POWER_BANDS } from "../data/mockData";
import { isOpen24h, isOpenNow } from "./hours";

export const DEFAULT_FILTERS = {
  query: "",
  connectorTypes: [], // ids de CONNECTOR_TYPES
  powerBands: [], // ids de POWER_BANDS
  amenities: [], // ids de AMENITIES
  hours: "any", // "any" | "open24h" | "openNow"
};

function pointMaxPower(point) {
  return Math.max(...point.connectors.map((c) => c.powerKw));
}

function matchesPowerBand(point, bandIds) {
  if (bandIds.length === 0) return true;
  const bands = POWER_BANDS.filter((b) => bandIds.includes(b.id));
  return point.connectors.some((connector) =>
    bands.some((band) => connector.powerKw >= band.min && connector.powerKw <= band.max)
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
  if (hoursMode === "any") return true;
  if (hoursMode === "open24h") return isOpen24h(point.operatingHours);
  if (hoursMode === "openNow") return isOpenNow(point.operatingHours);
  return true;
}

function matchesQuery(point, query) {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return (
    point.name.toLowerCase().includes(q) || point.address.toLowerCase().includes(q)
  );
}

export function filterPoints(points, filters) {
  return points
    .filter((p) => matchesQuery(p, filters.query))
    .filter((p) => matchesConnectorTypes(p, filters.connectorTypes))
    .filter((p) => matchesPowerBand(p, filters.powerBands))
    .filter((p) => matchesAmenities(p, filters.amenities))
    .filter((p) => matchesHours(p, filters.hours))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export function countActiveFilters(filters) {
  return (
    filters.connectorTypes.length +
    filters.powerBands.length +
    filters.amenities.length +
    (filters.hours !== "any" ? 1 : 0)
  );
}

export { pointMaxPower };
export default filterPoints;
