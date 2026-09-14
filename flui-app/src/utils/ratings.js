import { REVIEW_ASPECTS, REVIEW_TAGS } from "../data/mockData";

// Agregação das avaliações de um ponto e cálculo do FluiScore.
//
// Por que um score próprio e não só a média de estrelas?
// Uma média de estrelas mistura "gostei do café" com "o carregador não
// funcionou". Para quem dirige elétrico, o que mais pesa é CONSEGUIR
// CARREGAR. O FluiScore (0–10) combina:
//   50% — taxa de sucesso de recarga relatada ("Conseguiu carregar?")
//   35% — nota geral média
//   15% — penalidade por espera média relatada
// com peso maior para avaliações recentes (meia-vida de 30 dias), porque
// um carregador que quebrou ontem importa mais que um elogio de meses atrás.

const HALF_LIFE_DAYS = 30;

function recencyWeight(isoDate, now = Date.now()) {
  const ageDays = Math.max(0, (now - new Date(isoDate).getTime()) / 86400000);
  return Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
}

export function summarizeReviews(reviews) {
  const count = reviews.length;
  if (count === 0) {
    return {
      count: 0,
      average: 0,
      distribution: [0, 0, 0, 0, 0],
      aspects: {},
      successRate: null,
      avgWait: null,
      topTags: [],
      score: null,
    };
  }

  const distribution = [0, 0, 0, 0, 0]; // índice 0 = 1 estrela
  let weightSum = 0;
  let weightedOverall = 0;
  let weightedSuccess = 0;
  let weightedWait = 0;
  const aspectTotals = {};
  const tagCounts = {};

  reviews.forEach((r) => {
    const w = recencyWeight(r.createdAt);
    weightSum += w;
    weightedOverall += r.overall * w;
    weightedSuccess += (r.charged ? 1 : 0) * w;
    weightedWait += (r.waitMinutes || 0) * w;
    distribution[Math.max(0, Math.min(4, r.overall - 1))] += 1;

    REVIEW_ASPECTS.forEach((a) => {
      const value = r.aspects?.[a.id];
      if (!value) return;
      aspectTotals[a.id] = aspectTotals[a.id] || { sum: 0, n: 0 };
      aspectTotals[a.id].sum += value;
      aspectTotals[a.id].n += 1;
    });

    (r.tags || []).forEach((t) => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });

  const average = reviews.reduce((s, r) => s + r.overall, 0) / count;
  const successRate = weightedSuccess / weightSum;
  const avgWait = weightedWait / weightSum;
  const weightedAvg = weightedOverall / weightSum;

  const aspects = {};
  Object.entries(aspectTotals).forEach(([id, { sum, n }]) => {
    aspects[id] = sum / n;
  });

  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => ({ ...REVIEW_TAGS.find((t) => t.id === id), count: n }))
    .filter((t) => t.id);

  const waitPenalty = Math.min(1, avgWait / 45); // 45+ min = penalidade máxima
  const raw = 0.5 * successRate + 0.35 * ((weightedAvg - 1) / 4) + 0.15 * (1 - waitPenalty);
  const score = Math.round(raw * 100) / 10; // 0.0 – 10.0

  return { count, average, distribution, aspects, successRate, avgWait, topTags, score };
}

export function scoreLabel(score) {
  if (score == null) return "Sem avaliações";
  if (score >= 8.5) return "Excelente";
  if (score >= 7) return "Muito bom";
  if (score >= 5.5) return "Bom";
  if (score >= 4) return "Regular";
  return "Atenção";
}

export function formatRating(value) {
  return value.toFixed(1).replace(".", ",");
}

export function formatWait(minutes) {
  if (minutes == null) return "—";
  if (minutes < 3) return "Sem espera";
  return `~${Math.round(minutes)} min`;
}

export function relativeDate(isoDate, now = new Date()) {
  const date = new Date(isoDate);
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
  if (diffDays <= 0) return "Hoje";
  if (diffDays === 1) return "Ontem";
  if (diffDays < 7) return `Há ${diffDays} dias`;
  if (diffDays < 30) {
    const weeks = Math.round(diffDays / 7);
    return `Há ${weeks} ${weeks === 1 ? "semana" : "semanas"}`;
  }
  const months = Math.round(diffDays / 30);
  return `Há ${months} ${months === 1 ? "mês" : "meses"}`;
}
