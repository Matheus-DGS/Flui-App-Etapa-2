// Funções utilitárias para interpretar o campo `operatingHours` dos pontos
// simulados (ex.: "24 horas" ou "06:00 – 23:00") e decidir se um ponto está
// aberto agora, sem depender de nenhuma API externa.

function parseHour(str) {
  const [h, m] = str.trim().split(":").map(Number);
  return h * 60 + (m || 0);
}

export function isOpen24h(operatingHours) {
  return /24\s*horas/i.test(operatingHours);
}

export function isOpenNow(operatingHours, now = new Date()) {
  if (isOpen24h(operatingHours)) return true;

  const match = operatingHours.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
  if (!match) return true; // formato desconhecido: não bloqueia o ponto

  const start = parseHour(match[1]);
  let end = parseHour(match[2]);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  if (end === 0) end = 24 * 60; // "05:00 – 00:00" = fecha à meia-noite
  if (end < start) {
    // funcionamento atravessa a meia-noite (ex.: 22:00 – 02:00)
    return nowMinutes >= start || nowMinutes <= end;
  }
  return nowMinutes >= start && nowMinutes <= end;
}

export function openStatusLabel(operatingHours, now = new Date()) {
  if (isOpen24h(operatingHours)) return { open: true, label: "Aberto 24h" };
  return isOpenNow(operatingHours, now)
    ? { open: true, label: "Aberto agora" }
    : { open: false, label: "Fechado agora" };
}

export default isOpenNow;
