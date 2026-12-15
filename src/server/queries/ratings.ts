import "server-only";

import { db } from "@/lib/db";

/** Moyenne arrondie au dixième ; `average` vaut null tant que personne n'a noté. */
export type RatingSummary = { average: number | null; count: number };

export const EMPTY_RATING: RatingSummary = { average: null, count: 0 };

function round(value: number | null): number | null {
  return value === null ? null : Math.round(value * 10) / 10;
}

/**
 * Moyennes de plusieurs recettes en une seule requête (une page de la liste).
 * Les recettes sans note sont absentes du groupBy : `.get()` renvoie alors
 * undefined, d'où le repli sur EMPTY_RATING côté appelant.
 */
export async function getRatingSummaries(
  recipeIds: string[],
): Promise<Map<string, RatingSummary>> {
  if (recipeIds.length === 0) return new Map();

  const groups = await db.rating.groupBy({
    by: ["recipeId"],
    where: { recipeId: { in: recipeIds } },
    _avg: { value: true },
    _count: { _all: true },
  });

  return new Map(
    groups.map((group) => [
      group.recipeId,
      { average: round(group._avg.value), count: group._count._all },
    ]),
  );
}

export async function getRatingSummary(recipeId: string): Promise<RatingSummary> {
  const summaries = await getRatingSummaries([recipeId]);
  return summaries.get(recipeId) ?? EMPTY_RATING;
}

/** Note donnée par un utilisateur à une recette, ou null. */
export async function getUserRating(
  recipeId: string,
  userId?: string,
): Promise<number | null> {
  if (!userId) return null;

  const rating = await db.rating.findUnique({
    where: { userId_recipeId: { userId, recipeId } },
    select: { value: true },
  });
  return rating?.value ?? null;
}

/** Notes d'un utilisateur sur plusieurs recettes (une page de la liste). */
export async function getUserRatings(
  recipeIds: string[],
  userId?: string,
): Promise<Map<string, number>> {
  if (!userId || recipeIds.length === 0) return new Map();

  const ratings = await db.rating.findMany({
    where: { userId, recipeId: { in: recipeIds } },
    select: { recipeId: true, value: true },
  });
  return new Map(ratings.map((rating) => [rating.recipeId, rating.value]));
}
