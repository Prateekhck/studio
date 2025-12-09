'use client';

import { initializeFirebase } from '@/firebase';
import { DUMMY_RECIPES } from './dummy-recipes';
import { addDoc, collection } from 'firebase/firestore';

// This is a one-time use utility for development to seed the database.
export async function seedDatabase(authorId: string) {
  const { firestore } = initializeFirebase();
  if (!firestore) {
    throw new Error('Firestore is not initialized.');
  }

  const recipesCollection = collection(firestore, 'recipes');

  // Clear existing recipes before seeding? Optional.
  // const existing = await getDocs(recipesCollection);
  // await Promise.all(existing.docs.map(doc => deleteDoc(doc.ref)));

  const promises = DUMMY_RECIPES.map((recipe) => {
    const recipeData = {
      ...recipe,
      authorId: authorId,
    };
    return addDoc(recipesCollection, recipeData);
  });

  await Promise.all(promises);
  console.log('Database seeded successfully!');
}
