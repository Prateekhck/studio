'use client';

import { useState, useMemo } from 'react';
import { attachRecipeImage, type Recipe } from '@/lib/recipes';
import RecipeCard from '@/components/recipe-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChefHat, X } from 'lucide-react';

export default function IngredientSearchPage() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const firestore = useFirestore();
  const recipesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'recipes'), where('published', '==', true)) : null),
    [firestore]
  );
  const { data: recipesData, isLoading } = useCollection<Omit<Recipe, 'image'>>(recipesQuery);

  const recipes = useMemo(() => {
    return recipesData?.map(attachRecipeImage) || [];
  }, [recipesData]);

  // Extract all unique ingredients from all recipes
  const allIngredients = useMemo(() => {
    const ingredientSet = new Set<string>();
    recipes.forEach(recipe => {
      recipe.ingredients.forEach(ingredient => {
        // Basic normalization to combine similar ingredients
        const normalized = ingredient.split(',')[0].trim().toLowerCase();
        ingredientSet.add(normalized.charAt(0).toUpperCase() + normalized.slice(1));
      });
    });
    return Array.from(ingredientSet).sort();
  }, [recipes]);

  const handleIngredientToggle = (ingredient: string) => {
    setSelectedIngredients(prev =>
      prev.includes(ingredient)
        ? prev.filter(i => i !== ingredient)
        : [...prev, ingredient]
    );
  };
  
  const filteredRecipes = useMemo(() => {
    if (selectedIngredients.length === 0) {
      return [];
    }

    const lowerCaseSelected = selectedIngredients.map(i => i.toLowerCase());

    const matchedRecipes = recipes.map(recipe => {
      const recipeIngredientsLower = recipe.ingredients.map(i => i.toLowerCase());
      const matchCount = lowerCaseSelected.reduce((count, selected) => {
         // Check if any recipe ingredient string includes the selected ingredient.
         // This handles cases like "250g Paneer, cubed" matching "Paneer"
        if (recipeIngredientsLower.some(recipeIng => recipeIng.includes(selected))) {
          return count + 1;
        }
        return count;
      }, 0);

      return { recipe, matchCount };
    });

    // Filter out recipes with no matches and sort by match count (descending)
    return matchedRecipes
      .filter(item => item.matchCount > 0)
      .sort((a, b) => b.matchCount - a.matchCount)
      .map(item => item.recipe);

  }, [selectedIngredients, recipes]);


  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Ingredient Search</h1>
        <p className="text-muted-foreground">
          Select the ingredients you have, and we'll suggest what you can cook!
        </p>
      </header>

      <div className="mb-6">
        <h2 className="font-headline text-xl font-bold mb-3">Your Ingredients</h2>
        <div className="flex flex-wrap gap-2">
          {allIngredients.map(ingredient => (
            <Button
              key={ingredient}
              variant={selectedIngredients.includes(ingredient) ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleIngredientToggle(ingredient)}
              className="rounded-full"
            >
              {ingredient}
              {selectedIngredients.includes(ingredient) && <X className="ml-2 h-3 w-3" />}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-headline text-2xl font-bold mb-4">What you can cook today</h2>
        
        {isLoading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && selectedIngredients.length > 0 && filteredRecipes.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredRecipes.map((recipe: Recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}

        {!isLoading && (selectedIngredients.length === 0 || filteredRecipes.length === 0) && (
           <div className="flex flex-col items-center justify-center text-center pt-10">
              <ChefHat className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h2 className="font-bold text-xl">
                {selectedIngredients.length === 0 ? 'Select ingredients to start' : 'No recipes found'}
              </h2>
              <p className="text-muted-foreground max-w-xs">
                {selectedIngredients.length === 0 
                    ? "Tap on the ingredients you have above."
                    : "Try selecting different or more common ingredients."
                }
              </p>
            </div>
        )}
      </div>
    </div>
  );
}

    