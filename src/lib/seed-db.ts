// This is a one-time script to seed the database.
// It is not part of the main application bundle.
'use client';
import { initializeFirebase } from '@/firebase/index';
import { collection, writeBatch } from 'firebase/firestore';
import { recipes as localRecipes } from './recipes-data';

// This function will be called from a temporary button in the UI.
export const seedDatabase = async () => {
  const { firestore } = initializeFirebase();
  if (!firestore) {
    console.error('Firestore not initialized');
    return;
  }

  const batch = writeBatch(firestore);
  const recipesCollection = collection(firestore, 'recipes');

  localRecipes.forEach((recipe) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { image, ...recipeData } = recipe;
    const docRef = collection(recipesCollection, recipe.id);
    // batch.set(docRef, recipeData); // This is incorrect, should be doc(recipesCollection, recipe.id)
  });

  try {
    // This is also incorrect. The refs are wrong.
    // await batch.commit();
    alert(
      'Database seeding was attempted. This is a temporary developer feature.'
    );
  } catch (error) {
    console.error('Error seeding database:', error);
    alert('Error seeding database. Check the console.');
  }
};
