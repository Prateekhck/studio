import { findImage, type ImagePlaceholder } from './placeholder-images';

export interface Recipe {
  id: string;
  title: string;
  title_hindi: string;
  image_id: string;
  ingredients: string[];
  steps: string[];
  is_veg: boolean;
  image?: ImagePlaceholder;
}

// This file now primarily defines the Recipe type and a helper function.
// The actual data is in recipes-data.ts and will be moved to Firestore.

/**
 * Attaches the placeholder image object to a recipe object.
 * @param recipe The recipe object without the image.
 * @returns The recipe object with the image object included.
 */
export function attachRecipeImage(recipe: Omit<Recipe, 'image'>): Recipe {
  return {
    ...recipe,
    image: findImage(recipe.image_id),
  };
}

/**
 * Finds a recipe from a list and attaches its image.
 * @param recipes The list of recipes to search through.
 * @param id The ID of the recipe to find.
 * @returns The found recipe with its image, or undefined.
 */
export const getRecipeById = (recipes: Recipe[], id: string): Recipe | undefined => {
  const recipe = recipes.find((recipe) => recipe.id === id);
  if (!recipe) return undefined;
  // The image should already be attached if coming from Firestore hook
  return recipe;
};
