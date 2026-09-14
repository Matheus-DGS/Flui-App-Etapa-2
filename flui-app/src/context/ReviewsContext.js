import React, { createContext, useCallback, useContext, useMemo } from "react";
import usePersistedState from "../utils/usePersistedState";
import { CHARGING_POINTS, SEED_REVIEWS } from "../data/mockData";
import { summarizeReviews } from "../utils/ratings";

// Sistema de avaliação. As avaliações da comunidade vêm do mock; as do
// próprio usuário (e os votos de "útil") ficam persistidos no aparelho e
// entram imediatamente no cálculo do FluiScore do ponto.
const ReviewsContext = createContext(null);

export function ReviewsProvider({ children }) {
  const [myReviews, setMyReviews] = usePersistedState("myReviews", []);
  const [helpfulVotes, setHelpfulVotes] = usePersistedState("helpfulVotes", []); // ids de reviews

  const allReviews = useMemo(() => {
    const mine = myReviews.map((r) => ({ ...r, mine: true }));
    return [...mine, ...SEED_REVIEWS];
  }, [myReviews]);

  const reviewsByPoint = useMemo(() => {
    const map = {};
    allReviews.forEach((r) => {
      map[r.pointId] = map[r.pointId] || [];
      map[r.pointId].push({
        ...r,
        helpful: r.helpful + (helpfulVotes.includes(r.id) ? 1 : 0),
        votedHelpful: helpfulVotes.includes(r.id),
      });
    });
    Object.values(map).forEach((list) => list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    return map;
  }, [allReviews, helpfulVotes]);

  const summaries = useMemo(() => {
    const result = {};
    CHARGING_POINTS.forEach((p) => {
      result[p.id] = summarizeReviews(reviewsByPoint[p.id] || []);
    });
    return result;
  }, [reviewsByPoint]);

  const getReviews = useCallback((pointId) => reviewsByPoint[pointId] || [], [reviewsByPoint]);
  const getMyReview = useCallback((pointId) => myReviews.find((r) => r.pointId === pointId) || null, [myReviews]);

  // Um motorista tem no máximo uma avaliação por ponto; enviar de novo atualiza.
  const submitReview = useCallback(
    (pointId, data) => {
      const existing = myReviews.find((r) => r.pointId === pointId);
      const now = new Date().toISOString();
      const reviewData = {
        id: existing?.id || `mine-${pointId}`,
        pointId,
        author: "Você",
        helpful: 0,
        ...data,
        createdAt: now,
      };
      setMyReviews((prev) => [reviewData, ...prev.filter((r) => r.pointId !== pointId)]);
      return { updated: !!existing, review: reviewData };
    },
    [myReviews, setMyReviews],
  );

  const deleteMyReview = useCallback(
    (pointId) => setMyReviews((prev) => prev.filter((r) => r.pointId !== pointId)),
    [setMyReviews],
  );

  const toggleHelpful = useCallback(
    (reviewId) =>
      setHelpfulVotes((prev) => (prev.includes(reviewId) ? prev.filter((id) => id !== reviewId) : [...prev, reviewId])),
    [setHelpfulVotes],
  );

  const value = useMemo(
    () => ({ summaries, getReviews, getMyReview, submitReview, deleteMyReview, toggleHelpful, myReviews }),
    [summaries, getReviews, getMyReview, submitReview, deleteMyReview, toggleHelpful, myReviews],
  );

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}

export function useReviews() {
  const ctx = useContext(ReviewsContext);
  if (!ctx) throw new Error("useReviews precisa estar dentro de <ReviewsProvider>");
  return ctx;
}
