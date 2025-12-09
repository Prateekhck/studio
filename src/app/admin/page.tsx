'use client';

import { useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, updateDoc } from 'firebase/firestore';
import { Loader2, LogIn, ShieldCheck, FileWarning } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Recipe } from '@/lib/recipes';
import Link from 'next/link';

function RecipeRow({ recipe, onToggle }: { recipe: Recipe; onToggle: (id: string, published: boolean) => void }) {
  const [isChecked, setIsChecked] = useState(recipe.published);

  const handleToggle = (checked: boolean) => {
    setIsChecked(checked);
    onToggle(recipe.id, checked);
  };

  return (
    <div className="flex items-center justify-between p-4 border-b">
      <div>
        <p className="font-semibold">{recipe.title}</p>
        <p className="text-sm text-muted-foreground">{recipe.id}</p>
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id={`publish-switch-${recipe.id}`}
          checked={isChecked}
          onCheckedChange={handleToggle}
        />
        <Label htmlFor={`publish-switch-${recipe.id}`}>{isChecked ? 'Published' : 'Hidden'}</Label>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userRecipesQuery = useMemoFirebase(
    () =>
      user && firestore
        ? query(collection(firestore, 'recipes'), where('authorId', '==', user.uid))
        : null,
    [user, firestore]
  );
  const { data: recipes, isLoading: areRecipesLoading } = useCollection<Recipe>(userRecipesQuery);

  const handleTogglePublished = async (recipeId: string, published: boolean) => {
    if (!firestore) return;
    try {
      const recipeRef = doc(firestore, 'recipes', recipeId);
      await updateDoc(recipeRef, { published: published });
      toast({
        title: 'Recipe Updated',
        description: `Recipe has been ${published ? 'published' : 'hidden'}.`,
      });
    } catch (error: any) {
      console.error("Error updating recipe:", error);
      toast({
        variant: 'destructive',
        title: 'Error updating recipe',
        description: error.message || 'An unexpected error occurred.',
      });
    }
  };

  if (isUserLoading || areRecipesLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center pt-16 text-center p-4 h-full">
        <ShieldCheck className="mb-4 h-24 w-24 text-muted-foreground/30" />
        <h2 className="text-xl font-bold">Admin Access Only</h2>
        <p className="mb-8 max-w-xs text-muted-foreground">
          You must be logged in to access this page.
        </p>
        <Button asChild size="lg">
          <Link href="/login">
            <LogIn className="mr-2 h-5 w-5" />
            Go to Login
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Admin Panel</h1>
        <p className="text-muted-foreground">Manage your submitted recipes.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Your Recipes</CardTitle>
          <CardDescription>
            Toggle the switch to publish or unpublish a recipe from the public pages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recipes && recipes.length > 0 ? (
            <div>
              {recipes.map((recipe) => (
                <RecipeRow key={recipe.id} recipe={recipe} onToggle={handleTogglePublished} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
              <FileWarning className="h-12 w-12 mb-4" />
              <p className="font-semibold">No recipes found.</p>
              <p className="text-sm">You haven't created any recipes yet.</p>
              <Button variant="outline" size="sm" asChild className="mt-4">
                <Link href="/create">Create a Recipe</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    