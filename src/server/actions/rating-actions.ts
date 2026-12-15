"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { rateRecipeSchema } from "@/schemas/rating";
import { getRatingSummary, type RatingSummary } from "@/server/queries/ratings";
import {
  NotFoundError,
  toActionResult,
  type ActionResult,
} from "@/lib/errors";

/**
 * Note (ou retire la note de) l'utilisateur connecté sur une recette.
 *
 * Mêmes règles que recipe-actions.ts : requireUser en première ligne,
 * revalidation zod, et la note est toujours écrite au nom de la session.
 */
export async function rateRecipe(
  input: unknown,
): Promise<ActionResult<RatingSummary>> {
  try {
    const user = await requireUser();

    const parsed = rateRecipeSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, message: "Note invalide." };
    }
    const { recipeId, value } = parsed.data;

    // On ne note que ce qu'on peut voir : une recette publique, ou son propre
    // brouillon. Le brouillon d'un autre est traité comme inexistant.
    const recipe = await db.recipe.findFirst({
      where: {
        id: recipeId,
        OR: [{ isComplete: true }, { authorId: user.id }],
      },
      select: { slug: true },
    });
    if (!recipe) throw new NotFoundError();

    if (value === null) {
      await db.rating.deleteMany({ where: { userId: user.id, recipeId } });
    } else {
      await db.rating.upsert({
        where: { userId_recipeId: { userId: user.id, recipeId } },
        create: { userId: user.id, recipeId, value },
        update: { value },
      });
    }

    revalidatePath("/recettes");
    revalidatePath(`/recettes/${recipe.slug}`);

    return { ok: true, data: await getRatingSummary(recipeId) };
  } catch (error) {
    return toActionResult(error);
  }
}
