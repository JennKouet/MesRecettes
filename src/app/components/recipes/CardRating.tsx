"use client";

import type { RatingSummary } from "@/server/queries/ratings";
import { StarDisplay } from "./StarRating";
import StarPicker, { useRecipeRating } from "./StarPicker";

/**
 * Bandeau de note d'une carte : moyenne à gauche, note de l'utilisateur à
 * droite. Il vit HORS du lien de la carte : un bouton dans un <a> est du HTML
 * invalide, et le clic ouvrirait la fiche au lieu de noter.
 */
export default function CardRating({
  recipeId,
  initialRating,
  initialViewerRating,
  isLoggedIn,
}: {
  recipeId: string;
  initialRating: RatingSummary;
  initialViewerRating: number | null;
  isLoggedIn: boolean;
}) {
  const { rating, viewerRating, error, isPending, rate } = useRecipeRating({
    recipeId,
    initialRating,
    initialViewerRating,
  });

  // Visiteur sans compte et recette jamais notée : rien d'utile à montrer.
  if (!isLoggedIn && rating.average === null) return null;

  return (
    <div className="flex flex-col gap-1 border-t border-bordure px-4 py-2.5 text-xs text-encre-muted">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {rating.average !== null ? (
          <StarDisplay rating={rating} />
        ) : (
          <span className="text-encre-faint">Pas encore notée</span>
        )}

        {isLoggedIn && (
          <div className="flex items-center gap-1.5">
            <span>{viewerRating ? "Votre note" : "Noter"}</span>
            <StarPicker
              value={viewerRating}
              onRate={rate}
              disabled={isPending}
              size="sm"
            />
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-tomate-700">
          {error}
        </p>
      )}
    </div>
  );
}
