"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { cn } from "@/lib/cn";
import { RATING_MAX } from "@/schemas/rating";
import { rateRecipe } from "@/server/actions/rating-actions";
import type { RatingSummary } from "@/server/queries/ratings";
import { StarDisplay } from "@/app/components/recipes/StarRating";

const STAR_LABELS = ["Bof", "Passable", "Bon", "Très bon", "Excellent"];

/**
 * Moyenne de la recette + sélecteur de la note de l'utilisateur.
 *
 * Cliquer sur l'étoile déjà choisie retire la note. Un visiteur sans compte
 * voit la moyenne et un lien vers la connexion.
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
  const [rating, setRating] = useState(initialRating);
  const [viewerRating, setViewerRating] = useState(initialViewerRating);
  const [hovered, setHovered] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleRate(value: number) {
    const next = value === viewerRating ? null : value;
    const previous = viewerRating;

    // Mise à jour optimiste : l'étoile répond tout de suite, la moyenne suit
    // dès que le serveur la renvoie.
    setViewerRating(next);
    setError(null);

    startTransition(async () => {
      const result = await rateRecipe({ recipeId, value: next });
      if (!result.ok) {
        setViewerRating(previous);
        setError(result.message);
        return;
      }
      setRating(result.data);
    });
  }

  const shown = hovered ?? viewerRating ?? 0;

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
          <div
            role="radiogroup"
            aria-label="Votre note"
            className="flex"
            onMouseLeave={() => setHovered(null)}
          >
            {Array.from({ length: RATING_MAX }, (_, index) => {
              const value = index + 1;
              const filled = value <= shown;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={viewerRating === value}
                  aria-label={`${value} sur ${RATING_MAX} — ${STAR_LABELS[index]}`}
                  title={
                    viewerRating === value
                      ? "Retirer ma note"
                      : STAR_LABELS[index]
                  }
                  disabled={isPending}
                  onMouseEnter={() => setHovered(value)}
                  onFocus={() => setHovered(value)}
                  onBlur={() => setHovered(null)}
                  onClick={() => handleRate(value)}
                  className={cn(
                    "cursor-pointer px-0.5 text-2xl leading-none transition disabled:cursor-wait",
                    filled ? "text-safran-500" : "text-bordure",
                    "hover:scale-110",
                  )}
                >
                  ★
                </button>
              );
            })}
          </div>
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
