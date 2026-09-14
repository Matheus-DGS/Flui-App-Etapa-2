import { CONNECTOR_TYPES } from "../data/mockData";

// Estimativa de recarga "para o SEU carro" — o diferencial da Flui.
// Em vez de só mostrar a potência nominal do carregador (dado que o
// motorista precisa traduzir mentalmente), o app cruza:
//   potência do conector × limite do carro (AC ou DC) × bateria atual
// e responde a pergunta que realmente importa: "quanto tempo e quanto
// dinheiro até eu sair daqui com a bateria na meta?".
//
// Modelo simplificado (dados simulados): eficiência média de 90% e uma
// perda extra acima de 80% (a curva de carga desacelera perto do fim).

const EFFICIENCY = 0.9;

export function maxPower(point) {
  return Math.max(...point.connectors.map((c) => c.powerKw));
}

export function totalAvailable(point) {
  return point.connectors.reduce((sum, c) => sum + c.available, 0);
}

export function totalConnectors(point) {
  return point.connectors.reduce((sum, c) => sum + c.total, 0);
}

export function isFastCharge(point) {
  return point.connectors.some((c) => c.powerKw >= 50);
}

export function connectorMeta(typeId) {
  return CONNECTOR_TYPES.find((t) => t.id === typeId) || null;
}

export function isConnectorCompatible(vehicle, connector) {
  if (!vehicle) return true;
  return vehicle.connectors.includes(connector.type);
}

export function isPointCompatible(vehicle, point) {
  if (!vehicle) return true;
  return point.connectors.some((c) => isConnectorCompatible(vehicle, c));
}

// Potência que o carro realmente consegue puxar daquele conector.
export function effectivePower(vehicle, connector) {
  const meta = connectorMeta(connector.type);
  if (!vehicle) return connector.powerKw;
  const carLimit = meta?.current === "AC" ? vehicle.maxAcKw : vehicle.maxDcKw;
  return Math.min(connector.powerKw, carLimit);
}

function minutesToCharge(vehicle, powerKw, fromPct, toPct) {
  if (powerKw <= 0 || toPct <= fromPct) return 0;
  const linearTo = Math.min(toPct, 80);
  const energyLinear = (vehicle.batteryKwh * Math.max(0, linearTo - fromPct)) / 100;
  // acima de 80% a potência cai para ~40% (curva de carga)
  const energyTaper = (vehicle.batteryKwh * Math.max(0, toPct - Math.max(80, fromPct))) / 100;
  const hours = energyLinear / (powerKw * EFFICIENCY) + energyTaper / (powerKw * 0.4 * EFFICIENCY);
  return Math.round(hours * 60);
}

// Escolhe o melhor conector compatível (preferindo os que têm vaga livre)
// e devolve tempo, custo e energia estimados.
export function estimateCharge(point, vehicle, batteryPct, targetPct) {
  if (!vehicle) return null;

  const compatible = point.connectors.filter((c) => isConnectorCompatible(vehicle, c));
  if (compatible.length === 0) return { compatible: false };

  const ranked = [...compatible].sort((a, b) => {
    const freeA = a.available > 0 ? 1 : 0;
    const freeB = b.available > 0 ? 1 : 0;
    if (freeA !== freeB) return freeB - freeA;
    return effectivePower(vehicle, b) - effectivePower(vehicle, a);
  });

  const best = ranked[0];
  const power = effectivePower(vehicle, best);
  const from = Math.max(0, Math.min(100, batteryPct));
  const to = Math.max(from, Math.min(100, targetPct));
  const energyKwh = (vehicle.batteryKwh * (to - from)) / 100 / EFFICIENCY;
  const minutes = minutesToCharge(vehicle, power, from, to);
  const addedRangeKm = Math.round((vehicle.rangeKm * (to - from)) / 100);

  return {
    compatible: true,
    connector: best,
    connectorLabel: connectorMeta(best.type)?.short || best.type,
    powerKw: power,
    limitedByCar: power < best.powerKw,
    minutes,
    energyKwh,
    cost: energyKwh * point.pricePerKwh,
    addedRangeKm,
    hasFreeSpot: best.available > 0,
  };
}

export function formatMinutes(minutes) {
  if (minutes == null) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function formatMinutesSpoken(minutes) {
  if (minutes < 60) return `${minutes} minutos`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hours = `${h} ${h === 1 ? "hora" : "horas"}`;
  return m === 0 ? hours : `${hours} e ${m} minutos`;
}

export function formatCurrency(value) {
  if (value === 0) return "Grátis";
  return `R$ ${value.toFixed(2).replace(".", ",")}`;
}

export function formatPricePerKwh(price) {
  return price === 0 ? "Grátis" : `${formatCurrency(price)}/kWh`;
}

export function formatDistance(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${String(km).replace(".", ",")} km`;
}
