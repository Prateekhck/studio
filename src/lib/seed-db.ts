import { collection, doc, writeBatch, Firestore } from 'firebase/firestore';
import { recipes as localRecipes } from '@/lib/recipes-data';

/**
 * Seeds the Firestore database with the initial set of recipes.
 * This is a one-time operation.
 * @param {Firestore} db - The Firestore database instance.
 */
export async function seedDatabase(db: Firestore) {
  const recipesCollection = collection(db, 'recipes');
  const batch = writeBatch(db);

  console.log('Starting to seed database...');

  localRecipes.forEach((recipe) => {
    // We don't need the `image` property in Firestore
    const { image, ...recipeData } = recipe;
    const docRef = doc(recipesCollection, recipe.id);
    batch.set(docRef, recipeData);
  });

  try {
    await batch.commit();
    console.log(`Successfully seeded ${localRecipes.length} recipes.`);
    alert(`Successfully seeded ${localRecipes.length} recipes.`);
  } catch (error) {
    console.error('Error seeding database: ', error);
    alert('Error seeding database. Check the console for more information.');
  }
}
