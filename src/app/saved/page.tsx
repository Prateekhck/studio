'use client';

import { BookmarkX } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { Recipe } from '@/lib/recipes';
import RecipeCard from '@/components/recipe-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, documentId } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';
import { attachRecipeImage } from '@/lib/recipes';

export default function SavedPage() {
  const [savedRecipeIds] = useLocalStorage<string[]>('saved_recipe_ids', []);
  const firestore = useFirestore();

  const savedRecipesQuery = useMemoFirebase(
    () =>
      firestore && savedRecipeIds.length > 0
        ? query(collection(firestore, 'recipes'), where(documentId(), 'in', savedRecipeIds))
        : null,
    [firestore, savedRecipeIds]
  );
  
  const { data: recipesData, isLoading } = useCollection<Omit<Recipe, 'image'>>(savedRecipesQuery);

  const recipes = useMemo(() => {
    return recipesData?.map(attachRecipeImage) || [];
  }, [recipesData]);

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Liked Recipes</h1>
        <p className="text-muted-foreground">
          Your favorite recipes, available offline.
        </p>
      </header>

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: savedRecipeIds.length || 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && recipes && recipes.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {recipes.map((recipe: Recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      ) : (
        !isLoading && (
            <div className="flex flex-col items-center justify-center text-center pt-16">
              <BookmarkX className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h2 className="font-bold text-xl">No Liked Recipes</h2>
              <p className="text-muted-foreground">
                You can like recipes from their detail page.
              </p>
            </div>
        )
      )}
    </div>
  );
}
