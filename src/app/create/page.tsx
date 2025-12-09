'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Loader2, LogIn, Mic } from 'lucide-react';
import Link from 'next/link';
import { useSpeechToText } from '@/hooks/use-speech-to-text';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';

const recipeSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  title_hindi: z.string().min(1, 'Hindi title cannot be empty.'),
  ingredients: z.array(z.object({ value: z.string().min(1, 'Ingredient cannot be empty.') })).min(1, 'At least one ingredient is required.'),
  steps: z.array(z.object({ value: z.string().min(1, 'Step cannot be empty.') })).min(1, 'At least one step is required.'),
  published: z.boolean(),
});

type RecipeFormValues = z.infer<typeof recipeSchema>;

export default function CreateRecipePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeDictationField, setActiveDictationField] = useState<string | null>(null);

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
  } = useSpeechToText();

  const { register, control, handleSubmit, formState: { errors }, setValue, getValues } = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      title: '',
      title_hindi: '',
      ingredients: [{ value: '' }],
      steps: [{ value: '' }],
      published: true,
    },
  });

  useEffect(() => {
    // This effect runs when listening has stopped AND there is a final transcript.
    if (!isListening && transcript && activeDictationField) {
        const baseText = getValues(activeDictationField as keyof RecipeFormValues);
        const newText = baseText ? `${baseText} ${transcript}`.trim() : transcript;
        setValue(activeDictationField as any, newText, { shouldValidate: true });
        setActiveDictationField(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript, isListening]);


  const handleMicClick = (fieldName: string) => {
    if (isListening && activeDictationField === fieldName) {
      stopListening();
    } else if (isListening) {
      // If listening on another field, stop it first, then start new one
      stopListening();
      setActiveDictationField(fieldName);
      startListening();
    }
     else {
      setActiveDictationField(fieldName);
      startListening();
    }
  };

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
      is_veg: true, 
      image_id: 'masala-chai',
      authorId: user.uid,
      published: data.published, 
    };

    try {
      await setDoc(newRecipeRef, newRecipe);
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
    } finally {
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

  const MicButton = ({ fieldName }: { fieldName: string }) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => handleMicClick(fieldName)}
      className={cn(
        'text-muted-foreground',
        isListening && activeDictationField === fieldName && 'text-destructive animate-pulse'
      )}
    >
      <Mic className="h-4 w-4" />
    </Button>
  );

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Create a New Recipe</h1>
        <p className="text-muted-foreground">Share your culinary creations with the world. Tap the mic to use your voice.</p>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="space-y-2">
          <Label htmlFor="title">Recipe Title (English)</Label>
          <div className="flex items-center gap-2">
            <Input id="title" {...register('title')} />
            <MicButton fieldName="title" />
          </div>
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="title_hindi">Recipe Title (Hindi)</Label>
           <div className="flex items-center gap-2">
            <Input id="title_hindi" {...register('title_hindi')} />
            <MicButton fieldName="title_hindi" />
          </div>
          {errors.title_hindi && <p className="text-sm text-destructive">{errors.title_hindi.message}</p>}
        </div>

        <div className="space-y-4">
          <Label>Ingredients</Label>
          {ingredientsFields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <Input {...register(`ingredients.${index}.value`)} placeholder={`Ingredient ${index + 1}`} />
              <MicButton fieldName={`ingredients.${index}.value`} />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
           {errors.ingredients?.root && <p className="text-sm text-destructive">{errors.ingredients.root.message}</p>}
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
               <MicButton fieldName={`steps.${index}.value`} />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeStep(index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {errors.steps?.root && <p className="text-sm text-destructive">{errors.steps.root.message}</p>}
          <Button type="button" variant="outline" size="sm" onClick={() => appendStep({ value: '' })}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Step
          </Button>
        </div>

        <div className="flex items-center space-x-2">
            <Switch id="published" {...register('published')} />
            <Label htmlFor="published">Publish this recipe immediately</Label>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Create Recipe
        </Button>
      </form>
    </div>
  );
}
