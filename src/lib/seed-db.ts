'use client';

import { initializeFirebase } from '@/firebase';
import { DUMMY_RECIPES } from './dummy-recipes';
import { doc, setDoc, collection } from 'firebase/firestore';

// This is a one-time use utility for development to seed the database.
export async function seedDatabase(authorId: string) {
  const { firestore } = initializeFirebase();
  if (!firestore) {
    throw new Error('Firestore is not initialized.');
  }

  const recipesCollection = collection(firestore, 'recipes');

  const promises = DUMMY_RECIPES.map((recipe) => {
    // Remove the 'published' field from the dummy recipe before seeding
    const { published, ...recipeData } = recipe;
    const recipeRef = doc(recipesCollection, recipe.id);
    const dataToSet = {
      ...recipeData,
      authorId: authorId,
    };
    return setDoc(recipeRef, dataToSet);
  });

  await Promise.all(promises);
  console.log('Database seeded successfully!');
}
