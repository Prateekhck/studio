'use client';

import { BookmarkX } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { Recipe } from '@/lib/recipes';
import RecipeCard from '@/components/recipe-card';

export default function SavedPage() {
  const [savedRecipes] = useLocalStorage<Recipe[]>('saved_recipes', []);

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Saved Recipes</h1>
        <p className="text-muted-foreground">
          Your favorite recipes, available offline.
        </p>
      </header>

      {savedRecipes && savedRecipes.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {savedRecipes.map((recipe: Recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center pt-16">
          <BookmarkX className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h2 className="font-bold text-xl">No Saved Recipes</h2>
          <p className="text-muted-foreground">
            You can save recipes for offline access from their detail page.
          </p>
        </div>
      )}
    </div>
  );
}
