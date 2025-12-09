'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Loader2, LogIn } from 'lucide-react';
import Link from 'next/link';

const recipeSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  title_hindi: z.string().min(3, 'Hindi title must be at least 3 characters long.'),
  ingredients: z.array(z.object({ value: z.string().min(1, 'Ingredient cannot be empty.') })).min(1, 'At least one ingredient is required.'),
  steps: z.array(z.object({ value: z.string().min(1, 'Step cannot be empty.') })).min(1, 'At least one step is required.'),
});

type RecipeFormValues = z.infer<typeof recipeSchema>;

export default function CreateRecipePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, control, handleSubmit, formState: { errors } } = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      title: '',
      title_hindi: '',
      ingredients: [{ value: '' }],
      steps: [{ value: '' }],
    },
  });

  const { fields: ingredientsFields, append: appendIngredient, remove: removeIngredient } = useFieldArray({
    control,
    name: 'ingredients',
  });

  const { fields: stepsFields, append: appendStep, remove: removeStep } = useFieldArray({
    control,
    name: 'steps',
  });

  const onSubmit: SubmitHandler<RecipeFormValues> = async (data) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to create a recipe.',
      });
      return;
    }

    setIsSubmitting(true);
    
    const recipesCollection = collection(firestore, 'recipes');
    const newRecipeRef = doc(recipesCollection);
    const newRecipe = {
      id: newRecipeRef.id,
      title: data.title,
      title_hindi: data.title_hindi,
      ingredients: data.ingredients.map(i => i.value),
      steps: data.steps.map(s => s.value),
      is_veg: true, // Defaulting to veg for now
      image_id: 'masala-chai', // Defaulting to a placeholder image
      authorId: user.uid,
      published: true, // Default to published
    };

    try {
      // Since addDoc doesn't allow setting a custom ID, we'll use setDoc with our generated ref
      await addDoc(recipesCollection, newRecipe);
      toast({
        title: 'Recipe Created!',
        description: `${newRecipe.title} has been added.`,
      });
      router.push(`/recipe/${newRecipe.id}`);
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: e.message || 'Could not create recipe.',
      });
      setIsSubmitting(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-4 h-full">
        <h2 className="text-xl font-bold">Please Log In</h2>
        <p className="mb-8 max-w-xs text-muted-foreground">
          You need to be logged in to create a new recipe.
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
        <h1 className="font-headline text-3xl font-bold">Create a New Recipe</h1>
        <p className="text-muted-foreground">Share your culinary creations with the world.</p>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="space-y-2">
          <Label htmlFor="title">Recipe Title (English)</Label>
          <Input id="title" {...register('title')} />
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="title_hindi">Recipe Title (Hindi)</Label>
          <Input id="title_hindi" {...register('title_hindi')} />
          {errors.title_hindi && <p className="text-sm text-destructive">{errors.title_hindi.message}</p>}
        </div>

        <div className="space-y-4">
          <Label>Ingredients</Label>
          {ingredientsFields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <Input {...register(`ingredients.${index}.value`)} placeholder={`Ingredient ${index + 1}`} />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {errors.ingredients && <p className="text-sm text-destructive">{errors.ingredients.message}</p>}
          <Button type="button" variant="outline" size="sm" onClick={() => appendIngredient({ value: '' })}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Ingredient
          </Button>
        </div>

        <div className="space-y-4">
          <Label>Steps</Label>
          {stepsFields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <Textarea {...register(`steps.${index}.value`)} placeholder={`Step ${index + 1}`} />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeStep(index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {errors.steps && <p className="text-sm text-destructive">{errors.steps.message}</p>}
          <Button type="button" variant="outline" size="sm" onClick={() => appendStep({ value: '' })}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Step
          </Button>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Create Recipe
        </Button>
      </form>
    </div>
  );
}
