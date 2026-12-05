"use client";

import { useState, useTransition } from "react";

import { cn } from "@/lib/cn";
import { RATING_MAX } from "@/schemas/rating";
import { rateRecipe } from "@/server/actions/rating-actions";
import type { RatingSummary } from "@/server/queries/ratings";

const STAR_LABELS = ["Bof", "Passable", "Bon", "Très bon", "Excellent"];

/**
 * Note de l'utilisateur connecté et moyenne qu'elle fait évoluer.
 *
 * Partagé par la fiche recette et les cartes de la liste : les deux gardent
 * ainsi le même comportement (mise à jour optimiste, retrait au second clic).
 */
export function useRecipeRating({
  recipeId,
  initialRating,
  initialViewerRating,
}: {
  recipeId: string;
  initialRating: RatingSummary;
  initialViewerRating: number | null;
}) {
  const [rating, setRating] = useState(initialRating);
  const [viewerRating, setViewerRating] = useState(initialViewerRating);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function rate(value: number) {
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

  return { rating, viewerRating, error, isPending, rate };
}

/** Rangée de cinq étoiles cliquables. Cliquer sur l'étoile choisie la retire. */
export default function StarPicker({
  value,
  onRate,
  disabled,
  size = "md",
}: {
  value: number | null;
  onRate: (value: number) => void;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? value ?? 0;

  return (
    <div
      role="radiogroup"
      aria-label="Votre note"
      className="flex"
      onMouseLeave={() => setHovered(null)}
    >
      {Array.from({ length: RATING_MAX }, (_, index) => {
        const star = index + 1;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} sur ${RATING_MAX} — ${STAR_LABELS[index]}`}
            title={value === star ? "Retirer ma note" : STAR_LABELS[index]}
            disabled={disabled}
            onMouseEnter={() => setHovered(star)}
            onFocus={() => setHovered(star)}
            onBlur={() => setHovered(null)}
            onClick={() => onRate(star)}
            className={cn(
              "cursor-pointer leading-none transition hover:scale-110 disabled:cursor-wait",
              size === "sm" ? "px-px text-lg" : "px-0.5 text-2xl",
              star <= shown ? "text-safran-500" : "text-bordure",
            )}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
