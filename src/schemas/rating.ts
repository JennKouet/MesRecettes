import { z } from "zod";

export const RATING_MAX = 5;

/**
 * `value: null` retire la note de l'utilisateur.
 *
 * Comme pour les menus, le client n'envoie jamais d'identifiant d'utilisateur :
 * la note est toujours enregistrée au nom de la session.
 */
export const rateRecipeSchema = z.object({
  recipeId: z.string().min(1),
  value: z.number().int().min(1).max(RATING_MAX).nullable(),
});

export type RateRecipeInput = z.infer<typeof rateRecipeSchema>;
