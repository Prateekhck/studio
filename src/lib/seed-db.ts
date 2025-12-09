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
    const recipeRef = doc(recipesCollection, recipe.id);
    const recipeData = {
      ...recipe,
      authorId: authorId,
    };
    return setDoc(recipeRef, recipeData);
  });

  await Promise.all(promises);
  console.log('Database seeded successfully!');
}
