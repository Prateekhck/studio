'use client';

import RecipeCard from '@/components/recipe-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { attachRecipeImage, type Recipe } from '@/lib/recipes';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

export default function Home() {
  const firestore = useFirestore();
  
  // Query for recipes that are marked as published
  const recipesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'recipes'), where('published', '==', true)) : null),
    [firestore]
  );
  
  const { data: recipesData, isLoading } = useCollection<Omit<Recipe, 'image'>>(recipesQuery);

  const recipes = useMemo(() => {
    return recipesData?.map(attachRecipeImage) || [];
  }, [recipesData]);


  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-4xl font-bold text-primary">RasoiBook</h1>
        <p className="text-muted-foreground">Your Pocket Recipe Guide</p>
      </header>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {isLoading &&
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        {!isLoading && recipes.map((recipe: Recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}
