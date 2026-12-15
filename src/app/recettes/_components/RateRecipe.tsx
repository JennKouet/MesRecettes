"use client";

import Link from "next/link";

import type { RatingSummary } from "@/server/queries/ratings";
import { StarDisplay } from "@/app/components/recipes/StarRating";
import StarPicker, { useRecipeRating } from "@/app/components/recipes/StarPicker";

/**
 * Moyenne de la recette + sélecteur de la note de l'utilisateur.
 *
 * Un visiteur sans compte voit la moyenne et un lien vers la connexion.
 */
export default function RateRecipe({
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

  return (
    <section
      aria-label="Notes"
      className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-encre-muted"
    >
      {rating.average !== null ? (
        <StarDisplay rating={rating} className="text-base" />
      ) : (
        <span className="text-encre-faint">Pas encore notée</span>
      )}

      {isLoggedIn ? (
        <div className="flex items-center gap-2">
          <span>{viewerRating ? "Votre note :" : "Noter :"}</span>
          <StarPicker value={viewerRating} onRate={rate} disabled={isPending} />
        </div>
      ) : (
        <Link
          href="/connexion"
          className="underline hover:text-tomate-600"
        >
          Connectez-vous pour noter
        </Link>
      )}

      {error && (
        <p role="alert" className="w-full text-sm text-tomate-700">
          {error}
        </p>
      )}
    </section>
  );
}
