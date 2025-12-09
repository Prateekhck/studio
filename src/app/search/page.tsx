'use client';

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { attachRecipeImage, type Recipe } from '@/lib/recipes';
import RecipeCard from '@/components/recipe-card';
import { Input } from '@/components/ui/input';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const firestore = useFirestore();
  const recipesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'recipes'), where('published', '==', true)) : null),
    [firestore]
  );
  const { data: recipesData, isLoading } = useCollection<Omit<Recipe, 'image'>>(recipesQuery);

  const recipes = useMemo(() => {
    return recipesData?.map(attachRecipeImage) || [];
  }, [recipesData]);

  const filteredRecipes = useMemo(() => {
    if (!searchQuery) {
      return recipes;
    }
    const lowerCaseQuery = searchQuery.toLowerCase();
    return recipes.filter(
      (recipe) =>
        recipe.title.toLowerCase().includes(lowerCaseQuery) ||
        recipe.title_hindi.toLowerCase().includes(lowerCaseQuery)
    );
  }, [searchQuery, recipes]);

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Search Recipes</h1>
        <p className="text-muted-foreground">
          Find your next favorite meal. Try searching in Hindi too!
        </p>
      </header>
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search for 'Aloo' or 'Paneer'..."
          className="w-full pl-10 text-base"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredRecipes.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredRecipes.map((recipe: Recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      ) : (
        !isLoading && (
          <div className="flex flex-col items-center justify-center text-center pt-16">
            <Search className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h2 className="font-bold text-xl">No Recipes Found</h2>
            <p className="text-muted-foreground">Try a different search term.</p>
          </div>
        )
      )}
    </div>
  );
}

    