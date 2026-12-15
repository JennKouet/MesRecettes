import { cn } from "@/lib/cn";
import { RATING_MAX } from "@/schemas/rating";
import type { RatingSummary } from "@/server/queries/ratings";

/** Formate une moyenne à la française : 4,5 et non 4.5. */
export function formatAverage(average: number): string {
  return average.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
}

/**
 * Affichage en lecture seule de la moyenne. Les étoiles sont remplies au
 * dixième près en superposant une rangée pleine, rognée à la bonne largeur,
 * sur une rangée vide.
 */
export function StarDisplay({
  rating,
  className,
}: {
  rating: RatingSummary;
  className?: string;
}) {
  if (rating.average === null) return null;

  const percent = (rating.average / RATING_MAX) * 100;
  const stars = "★".repeat(RATING_MAX);

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span aria-hidden className="relative inline-block leading-none">
        <span className="text-bordure">{stars}</span>
        <span
          className="absolute inset-0 overflow-hidden whitespace-nowrap text-safran-500"
          style={{ width: `${percent}%` }}
        >
          {stars}
        </span>
      </span>
      <span className="sr-only">
        Note moyenne : {formatAverage(rating.average)} sur {RATING_MAX},
      </span>
      <span>
        {formatAverage(rating.average)}{" "}
        <span className="text-encre-faint">({rating.count})</span>
      </span>
    </span>
  );
}
