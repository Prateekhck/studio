'use client';

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { attachRecipeImage, type Recipe } from '@/lib/recipes';
import useLocalStorage from '@/hooks/use-local-storage';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import VegIndicator from '@/components/veg-indicator';
import { ChefHat, Save, X, Loader2, Camera, Wand2, EyeOff } from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase, useCollection, useUser } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import CooksnapDialog from '@/components/cooksnap-dialog';
import AIVariationDialog from '@/components/ai-variation-dialog';
import CooksnapCard from '@/components/cooksnap-card';
import { Separator } from '@/components/ui/separator';
import type { Cooksnap } from '@/lib/recipes';
import { ADMIN_UID } from '@/lib/admin';

export default function RecipeDetailPage() {
  const [isCookMode, setCookMode] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [savedRecipes, setSavedRecipes] = useLocalStorage<string[]>('saved_recipe_ids', []);
  const [isCooksnapOpen, setCooksnapOpen] = useState(false);
  const [isAIVariationOpen, setAIVariationOpen] = useState(false);
  const { toast } = useToast();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const [isClient, setIsClient] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const firestore = useFirestore();
  const recipeRef = useMemoFirebase(
    () => (firestore && id ? doc(firestore, 'recipes', id) : null),
    [firestore, id]
  );
  const { data: recipeData, isLoading: isRecipeLoading } = useDoc<Omit<Recipe, 'image'>>(recipeRef);
  const recipe = recipeData ? attachRecipeImage(recipeData) : null;
  
  const cooksnapsQuery = useMemoFirebase(
    () => (firestore && id ? collection(firestore, `recipes/${id}/cooksnaps`) : null),
    [firestore, id]
  );
  const { data: cooksnaps, isLoading: areCooksnapsLoading } = useCollection<Cooksnap>(cooksnapsQuery);

  const isUserAdmin = user?.uid === ADMIN_UID;
  const canViewRecipe = recipe?.published || isUserAdmin || recipe?.authorId === user?.uid;

  useEffect(() => {
    if (recipe) {
      const alreadySaved = savedRecipes.includes(recipe.id);
      setIsSaved(alreadySaved);
    }
  }, [recipe, savedRecipes]);

  const toggleSave = () => {
    if (!recipe) return;

    if (isSaved) {
      setSavedRecipes(savedRecipes.filter((savedId) => savedId !== recipe.id));
      toast({
        title: 'Recipe Unsaved',
        description: `${recipe.title} has been removed from your saved recipes.`,
      });
    } else {
      setSavedRecipes([...savedRecipes, recipe.id]);
      toast({
        title: 'Recipe Saved!',
        description: `${recipe.title} has been saved for offline access.`,
      });
    }
    setIsSaved(!isSaved);
  };
  
  const isLoading = isRecipeLoading || !isClient;

  if (isLoading) {
    return (
        <div className="p-4 space-y-4">
            <Skeleton className="h-60 w-full" />
            <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
            </div>
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!recipe) {
    notFound();
  }
  
  if (!canViewRecipe) {
    return (
       <div className="flex h-full flex-col items-center justify-center p-4 text-center">
        <EyeOff className="h-12 w-12 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">Recipe Not Available</h1>
        <p className="mt-2 text-muted-foreground">
          This recipe is currently unpublished or has been removed.
        </p>
      </div>
    )
  }

  // We can safely assume recipe is not null beyond this point.
  if (!recipe) return null;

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
             {!recipe.published && <span className="ml-2 rounded-full bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">Unpublished</span>}
          </div>
          <h1 className="font-headline text-4xl font-bold mt-1">{recipe.title}</h1>
          <h2 className="text-2xl font-light">{recipe.title_hindi}</h2>
        </div>
      </div>

      <div className={cn("p-4", isCookMode && "hidden")}>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Button size="lg" onClick={() => setCookMode(true)}>
            <ChefHat className="mr-2 h-5 w-5" />
            Cook Mode
          </Button>
          <Button size="lg" variant={isSaved ? 'secondary' : 'outline'} onClick={toggleSave}>
            <Save className="mr-2 h-5 w-5" />
            {isSaved ? 'Saved' : 'Save Offline'}
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
            <AIVariationDialog
                recipe={recipe}
                open={isAIVariationOpen}
                onOpenChange={setAIVariationOpen}
            >
                <Button size="lg" variant="outline" className="w-full" onClick={() => setAIVariationOpen(true)}>
                    <Wand2 className="mr-2 h-5 w-5" />
                    Get AI Variation
                </Button>
            </AIVariationDialog>
            <CooksnapDialog
              recipeId={recipe.id}
              recipeTitle={recipe.title}
              open={isCooksnapOpen}
              onOpenChange={setCooksnapOpen}
            >
                <Button size="lg" className="w-full" onClick={() => setCooksnapOpen(true)}>
                    <Camera className="mr-2 h-5 w-5" />
                    I Made This!
                </Button>
            </CooksnapDialog>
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

      <Separator />

      <div className="p-4">
        <h2 className="font-headline text-2xl font-bold mb-4">Cooksnaps</h2>
        {areCooksnapsLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-48 w-full rounded-lg" />
                <Skeleton className="h-48 w-full rounded-lg" />
            </div>
        )}
        {!areCooksnapsLoading && cooksnaps && cooksnaps.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cooksnaps.map((snap) => (
              <CooksnapCard key={snap.id} cooksnap={snap} />
            ))}
          </div>
        ) : (
            !areCooksnapsLoading && <p className="text-muted-foreground">No one has posted a Cooksnap yet. Be the first!</p>
        )}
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
