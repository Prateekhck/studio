'use client';

import { initializeFirebase } from '@/firebase';
import { DUMMY_RECIPES } from './dummy-recipes';
import { collection, doc, setDoc } from 'firebase/firestore';

// This is a one-time use utility for development to seed the database.
export async function seedDatabase(authorId: string) {
  const { firestore } = initializeFirebase();
  if (!firestore) {
    throw new Error('Firestore is not initialized.');
  }

  const recipesCollection = collection(firestore, 'recipes');

  const promises = DUMMY_RECIPES.map((recipe) => {
    const recipeDocRef = doc(recipesCollection, recipe.id);
    const recipeData = {
      ...recipe,
      authorId: authorId,
    };
    // Using setDoc to ensure we can control the document ID
    return setDoc(recipeDocRef, recipeData);
  });

  await Promise.all(promises);
  console.log('Database seeded successfully!');
}
