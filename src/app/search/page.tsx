'use client';

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { recipes, type Recipe } from '@/lib/recipes';
import RecipeCard from '@/components/recipe-card';
import { Input } from '@/components/ui/input';

export default function SearchPage() {
  const [query, setQuery] = useState('');

  const filteredRecipes = useMemo(() => {
    if (!query) {
      return recipes;
    }
    const lowerCaseQuery = query.toLowerCase();
    return recipes.filter(
      (recipe) =>
        recipe.title.toLowerCase().includes(lowerCaseQuery) ||
        recipe.title_hindi.toLowerCase().includes(lowerCaseQuery)
    );
  }, [query]);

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
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filteredRecipes.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {filteredRecipes.map((recipe: Recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center pt-16">
          <Search className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h2 className="font-bold text-xl">No Recipes Found</h2>
          <p className="text-muted-foreground">Try a different search term.</p>
        </div>
      )}
    </div>
  );
}
