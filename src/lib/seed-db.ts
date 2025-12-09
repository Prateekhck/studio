'use client';

import { initializeFirebase } from '@/firebase';
import { DUMMY_RECIPES } from './dummy-recipes';
import { doc, setDoc, collection, getDocs, writeBatch } from 'firebase/firestore';

// This is a one-time use utility for development to seed the database.
export async function seedDatabase(authorId: string) {
  const { firestore } = initializeFirebase();
  if (!firestore) {
    throw new Error('Firestore is not initialized.');
  }

  const recipesCollection = collection(firestore, 'recipes');
  
  // Check if recipes already exist to prevent re-seeding
  const existingRecipes = await getDocs(recipesCollection);
  if (!existingRecipes.empty) {
    console.log('Database already contains recipes. Seeding skipped.');
    // However, let's ensure all existing recipes have the 'published' field.
    const batch = writeBatch(firestore);
    existingRecipes.forEach(docSnap => {
        const data = docSnap.data();
        if (data.published === undefined) {
             batch.update(docSnap.ref, { published: true });
        }
    });
    await batch.commit();
    console.log('Ensured all recipes have a `published` field.');
    return;
  }


  const promises = DUMMY_RECIPES.map((recipe) => {
    const recipeRef = doc(recipesCollection, recipe.id);
    const dataToSet = {
      ...recipe,
      authorId: authorId,
      published: true, // All seeded recipes are published by default
    };
    return setDoc(recipeRef, dataToSet);
  });

  await Promise.all(promises);
  console.log('Database seeded successfully!');
}
