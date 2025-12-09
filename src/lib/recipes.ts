import { findImage, type ImagePlaceholder } from './placeholder-images';
import type { Timestamp } from 'firebase/firestore';


export interface Recipe {
  id: string;
  title: string;
  title_hindi: string;
  image_id: string;
  ingredients: string[];
  steps: string[];
  is_veg: boolean;
  published: boolean;
  authorId?: string;
  image?: ImagePlaceholder;
}

export interface Cooksnap {
    id: string;
    recipeId: string;
    imageUrl: string;
    userId: string;
    userDisplayName: string;
    userPhotoUrl: string | null;
    comment: string;
    createdAt: Timestamp;
}

export interface MealPlan {
  id: string;
  userId: string;
  recipeId: string;
  date: string; // YYYY-MM-DD format
  mealType: 'Breakfast' | 'Lunch' | 'Dinner';
  recipe?: Recipe; // Optional: To be populated client-side
}


// This file now primarily defines the Recipe type and a helper function.
// The actual data is now in Firestore.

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

    