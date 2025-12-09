'use client';

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { getRecipeById, type Recipe } from '@/lib/recipes';
import useLocalStorage from '@/hooks/use-local-storage';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import VegIndicator from '@/components/veg-indicator';
import { ChefHat, Bookmark, BookmarkCheck, X } from 'lucide-react';

export default function RecipeDetailPage() {
  const [isCookMode, setCookMode] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [savedRecipes, setSavedRecipes] = useLocalStorage<Recipe[]>('saved_recipes', []);
  const { toast } = useToast();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';

  const recipe = getRecipeById(id);

  useEffect(() => {
    if (recipe) {
      const alreadySaved = savedRecipes.some((r) => r.id === recipe.id);
      setIsSaved(alreadySaved);
    }
  }, [recipe, savedRecipes]);

  if (!recipe) {
    notFound();
  }

  const handleSaveToggle = () => {
    if (isSaved) {
      setSavedRecipes(savedRecipes.filter((r) => r.id !== recipe.id));
      toast({
        title: 'Recipe Removed',
        description: `${recipe.title} has been removed from your saved recipes.`,
      });
    } else {
      setSavedRecipes([...savedRecipes, recipe]);
      toast({
        title: 'Recipe Saved!',
        description: `${recipe.title} is now available offline.`,
      });
    }
    setIsSaved(!isSaved);
  };

  const PageContent = () => (
    <>
      <div className="relative h-60 w-full">
        {recipe.image && (
          <Image
            src={recipe.image.imageUrl}
            alt={recipe.title}
            fill
            className="object-cover"
            priority
            data-ai-hint={recipe.image.imageHint}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-4 left-4 text-white">
          <div className="flex items-center gap-2">
            <VegIndicator isVeg={recipe.is_veg} />
            <span className="font-semibold">{recipe.is_veg ? 'Vegetarian' : 'Non-Vegetarian'}</span>
          </div>
          <h1 className="font-headline text-4xl font-bold mt-1">{recipe.title}</h1>
          <h2 className="text-2xl font-light">{recipe.title_hindi}</h2>
        </div>
      </div>

      <div className={cn("p-4", isCookMode && "hidden")}>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Button size="lg" onClick={() => setCookMode(true)}>
            <ChefHat className="mr-2 h-5 w-5" />
            Cook Mode
          </Button>
          <Button size="lg" variant={isSaved ? 'secondary' : 'outline'} onClick={handleSaveToggle}>
            {isSaved ? (
              <BookmarkCheck className="mr-2 h-5 w-5" />
            ) : (
              <Bookmark className="mr-2 h-5 w-5" />
            )}
            {isSaved ? 'Saved' : 'Save Offline'}
          </Button>
        </div>
      </div>

      <div className="px-4 pb-6">
        <h2 className="font-headline text-2xl font-bold mb-3">Ingredients</h2>
        <ul className="list-disc list-inside space-y-1 text-lg text-muted-foreground">
          {recipe.ingredients.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2 className="font-headline text-2xl font-bold mt-8 mb-3">Steps</h2>
        <ol className="list-decimal list-inside space-y-4 text-lg text-muted-foreground">
          {recipe.steps.map((item, index) => (
            <li key={index} className="pl-2">{item}</li>
          ))}
        </ol>
      </div>
    </>
  );

  const CookModeContent = () => (
     <div className="cook-mode">
        <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 h-12 w-12 text-white/70 hover:bg-white/20 hover:text-white"
            onClick={() => setCookMode(false)}
        >
            <X className="h-8 w-8" />
            <span className="sr-only">Exit Cook Mode</span>
        </Button>
        <h1 className="font-headline">{recipe.title}</h1>
        
        <h2>Ingredients</h2>
        <ul>
          {recipe.ingredients.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>Steps</h2>
        <ol>
          {recipe.steps.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ol>
     </div>
  );

  return (
    <>
      {isCookMode ? <CookModeContent/> : <PageContent />}
    </>
  );
}
