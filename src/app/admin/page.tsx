'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, doc, updateDoc, writeBatch, getDocs, where, orderBy } from 'firebase/firestore';
import { type Recipe, attachRecipeImage } from '@/lib/recipes';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Shield, AlertTriangle } from 'lucide-react';
import { ADMIN_UID } from '@/lib/admin';
import Link from 'next/link';

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  const recipesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'recipes'), orderBy('title')) : null),
    [firestore]
  );
  const { data: recipesData, isLoading: isRecipesLoading } = useCollection<Omit<Recipe, 'image'>>(recipesQuery);

  const recipes = useMemo(() => {
    return recipesData?.map(attachRecipeImage).sort((a, b) => (a.published === b.published ? 0 : a.published ? 1 : -1)) || [];
  }, [recipesData]);

  const handlePublishToggle = async (recipeId: string, currentStatus: boolean) => {
    if (!firestore) return;
    setIsUpdating(true);
    const recipeRef = doc(firestore, 'recipes', recipeId);
    try {
      await updateDoc(recipeRef, { published: !currentStatus });
      toast({
        title: 'Success!',
        description: `Recipe has been ${!currentStatus ? 'published' : 'unpublished'}.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update failed',
        description: error.message || 'Could not update the recipe status.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePublishAll = async () => {
    if (!firestore) return;
    setIsUpdating(true);
    const batch = writeBatch(firestore);
    const unpubQuery = query(collection(firestore, 'recipes'), where('published', '==', false));
    try {
      const querySnapshot = await getDocs(unpubQuery);
      querySnapshot.forEach((document) => {
        batch.update(document.ref, { published: true });
      });
      await batch.commit();
      toast({
        title: 'Success!',
        description: 'All unpublished recipes have been published.',
      });
    } catch (error: any) {
        toast({
        variant: 'destructive',
        title: 'Operation failed',
        description: error.message || 'Could not publish all recipes.',
        });
    } finally {
        setIsUpdating(false);
    }
  };


  const isLoading = isUserLoading || !isClient;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (user?.uid !== ADMIN_UID) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-4 text-center">
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-muted-foreground">
          You do not have permission to view this page.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Go to Homepage</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="font-headline text-3xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground">Manage all recipes.</p>
          </div>
        </div>
        <Button onClick={handlePublishAll} disabled={isUpdating}>
            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Publish All
        </Button>
      </header>

      {isRecipesLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="flex items-center gap-4 rounded-lg border bg-card p-3"
            >
              <Image
                src={recipe.image?.imageUrl || `https://picsum.photos/seed/${recipe.id}/100/100`}
                alt={recipe.title}
                width={64}
                height={64}
                className="rounded-md object-cover"
              />
              <div className="flex-1">
                <Link href={`/recipe/${recipe.id}`} className="hover:underline">
                  <h2 className="font-bold">{recipe.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    By: {recipe.authorId}
                  </p>
                </Link>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Switch
                  checked={recipe.published}
                  onCheckedChange={() => handlePublishToggle(recipe.id, recipe.published || false)}
                  disabled={isUpdating}
                  aria-label="Publish Recipe"
                />
                 <span className="text-xs text-muted-foreground">{recipe.published ? 'Published' : 'Draft'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
