// Dados simulados — conforme permitido nas Etapas 1 e 2 do desafio.
// Coordenadas centradas na região da Av. Paulista/SP apenas para dar
// realismo ao mapa. Nenhuma integração com API real de rede de recarga.

export const CONNECTOR_TYPES = [
  { id: "ccs2", label: "CCS Combo 2", icon: "ev-plug-ccs2" },
  { id: "tipo2", label: "Tipo 2 (Mennekes)", icon: "ev-plug-type2" },
  { id: "chademo", label: "CHAdeMO", icon: "ev-plug-chademo" },
];

export const POWER_BANDS = [
  { id: "fast", label: "Rápido (≥ 50 kW)", min: 50, max: Infinity },
  { id: "semi", label: "Semirrápido (22–49 kW)", min: 22, max: 49 },
  { id: "slow", label: "Lento (≤ 11 kW)", min: 0, max: 11 },
];

export const AMENITIES = [
  { id: "cafe", label: "Café", icon: "coffee" },
  { id: "restaurante", label: "Restaurante", icon: "silverware-fork-knife" },
  { id: "banheiro", label: "Banheiro", icon: "human-male-female" },
  { id: "wifi", label: "Wi-Fi grátis", icon: "wifi" },
  { id: "estacionamento", label: "Estacionamento coberto", icon: "car-side" },
  { id: "loja", label: "Loja de conveniência", icon: "store-outline" },
  { id: "descanso", label: "Área de descanso", icon: "sofa-outline" },
  { id: "shopping", label: "Shopping próximo", icon: "shopping-outline" },
];

export const HOURS_FILTERS = [
  { id: "any", label: "Qualquer horário" },
  { id: "open24h", label: "Aberto 24h" },
  { id: "openNow", label: "Aberto agora" },
];

export const STATUS = {
  available: { id: "available", label: "Disponível" },
  busy: { id: "busy", label: "Ocupado" },
  maintenance: { id: "maintenance", label: "Em manutenção" },
};

export const CHARGING_POINTS = [
  {
    id: "p1",
    name: "Flui Hub Paulista",
    address: "Av. Paulista, 1578 — Bela Vista, São Paulo",
    lat: -23.5613,
    lng: -46.6558,
    status: STATUS.available.id,
    operator: "Flui Energy",
    distanceKm: 0.6,
    pricePerKwh: 2.49,
    operatingHours: "24 horas",
    lowTraffic: "Madrugada, entre 00h e 06h",
    connectors: [
      { type: "ccs2", powerKw: 150, total: 4, available: 3 },
      { type: "tipo2", powerKw: 22, total: 2, available: 2 },
    ],
    amenities: ["cafe", "wifi", "banheiro", "estacionamento"],
  },
  {
    id: "p2",
    name: "EcoPonto Consolação",
    address: "R. da Consolação, 2340 — Consolação, São Paulo",
    lat: -23.5578,
    lng: -46.6624,
    status: STATUS.busy.id,
    operator: "VoltGrid",
    distanceKm: 1.2,
    pricePerKwh: 2.19,
    operatingHours: "06:00 – 23:00",
    lowTraffic: "Terças e quintas, entre 10h e 12h",
    connectors: [
      { type: "ccs2", powerKw: 50, total: 2, available: 0 },
      { type: "chademo", powerKw: 50, total: 1, available: 0 },
    ],
    amenities: ["loja", "banheiro"],
  },
  {
    id: "p3",
    name: "Flui Express Faria Lima",
    address: "Av. Brig. Faria Lima, 3477 — Itaim Bibi, São Paulo",
    lat: -23.5845,
    lng: -46.6832,
    status: STATUS.available.id,
    operator: "Flui Energy",
    distanceKm: 3.4,
    pricePerKwh: 2.79,
    operatingHours: "24 horas",
    lowTraffic: "Domingos, o dia inteiro",
    connectors: [
      { type: "ccs2", powerKw: 180, total: 6, available: 5 },
      { type: "tipo2", powerKw: 22, total: 4, available: 4 },
    ],
    amenities: ["cafe", "restaurante", "wifi", "estacionamento", "shopping"],
  },
  {
    id: "p4",
    name: "Recarga Vila Madalena",
    address: "R. Harmonia, 88 — Vila Madalena, São Paulo",
    lat: -23.5505,
    lng: -46.6913,
    status: STATUS.maintenance.id,
    operator: "VoltGrid",
    distanceKm: 4.1,
    pricePerKwh: 2.05,
    operatingHours: "08:00 – 20:00",
    lowTraffic: "Segundas-feiras, o dia inteiro",
    connectors: [{ type: "tipo2", powerKw: 11, total: 2, available: 0 }],
    amenities: ["cafe", "descanso"],
  },
  {
    id: "p5",
    name: "Flui Ponto Ibirapuera",
    address: "Av. Pedro Álvares Cabral, s/n — Ibirapuera, São Paulo",
    lat: -23.5874,
    lng: -46.6576,
    status: STATUS.available.id,
    operator: "Flui Energy",
    distanceKm: 2.7,
    pricePerKwh: 2.39,
    operatingHours: "05:00 – 00:00",
    lowTraffic: "Dias úteis, entre 14h e 16h",
    connectors: [
      { type: "ccs2", powerKw: 75, total: 3, available: 1 },
      { type: "tipo2", powerKw: 22, total: 3, available: 2 },
    ],
    amenities: ["descanso", "banheiro", "wifi"],
  },
  {
    id: "p6",
    name: "Estação Pinheiros Verde",
    address: "R. dos Pinheiros, 610 — Pinheiros, São Paulo",
    lat: -23.5666,
    lng: -46.6829,
    status: STATUS.busy.id,
    operator: "VoltGrid",
    distanceKm: 2.9,
    pricePerKwh: 2.15,
    operatingHours: "24 horas",
    lowTraffic: "Sábados, antes das 09h",
    connectors: [
      { type: "chademo", powerKw: 50, total: 2, available: 0 },
      { type: "ccs2", powerKw: 50, total: 2, available: 1 },
    ],
    amenities: ["loja", "wifi", "estacionamento"],
  },
  {
    id: "p7",
    name: "Flui Micro Jardins",
    address: "R. Oscar Freire, 1200 — Jardins, São Paulo",
    lat: -23.5629,
    lng: -46.6708,
    status: STATUS.available.id,
    operator: "Flui Energy",
    distanceKm: 1.8,
    pricePerKwh: 2.59,
    operatingHours: "24 horas",
    lowTraffic: "Quartas-feiras, entre 11h e 13h",
    connectors: [{ type: "tipo2", powerKw: 11, total: 4, available: 4 }],
    amenities: ["cafe", "loja"],
  },
  {
    id: "p8",
    name: "Recarga Shopping Morumbi",
    address: "Av. Roque Petroni Júnior, 1089 — Morumbi, São Paulo",
    lat: -23.6224,
    lng: -46.6987,
    status: STATUS.available.id,
    operator: "VoltGrid",
    distanceKm: 6.3,
    pricePerKwh: 2.29,
    operatingHours: "10:00 – 22:00",
    lowTraffic: "Dias úteis, antes das 12h",
    connectors: [
      { type: "ccs2", powerKw: 120, total: 4, available: 4 },
      { type: "tipo2", powerKw: 22, total: 4, available: 3 },
    ],
    amenities: ["shopping", "restaurante", "banheiro", "estacionamento", "wifi"],
  },
];

export function getPointById(id) {
  return CHARGING_POINTS.find((p) => p.id === id) || null;
}
