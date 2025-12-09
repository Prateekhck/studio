'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2 } from 'lucide-react';
import { Recipe } from '@/lib/recipes';
import { generateRecipeVariation, RecipeVariationOutput } from '@/ai/flows/recipe-variation-flow';

const variationRequestSchema = z.object({
  variationRequest: z.string().min(5, 'Please describe the variation you want.'),
});

type VariationRequestFormValues = z.infer<typeof variationRequestSchema>;

interface AIVariationDialogProps {
  recipe: Recipe;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export default function AIVariationDialog({
  recipe,
  open,
  onOpenChange,
  children
}: AIVariationDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [variationResult, setVariationResult] = useState<RecipeVariationOutput | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<VariationRequestFormValues>({
    resolver: zodResolver(variationRequestSchema),
  });

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      reset();
      setVariationResult(null);
    }
    onOpenChange(isOpen);
  };

  const onSubmit: SubmitHandler<VariationRequestFormValues> = async (data) => {
    setIsSubmitting(true);
    setVariationResult(null);

    try {
      const result = await generateRecipeVariation({
        recipeTitle: recipe.title,
        recipeIngredients: recipe.ingredients,
        recipeSteps: recipe.steps,
        variationRequest: data.variationRequest,
      });
      setVariationResult(result);
    } catch (error: any) {
      console.error("Error generating recipe variation:", error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! AI Failed.',
        description: error.message || 'Could not generate a recipe variation.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {children}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create an AI Variation</DialogTitle>
          <DialogDescription>
            Ask the AI to create a variation of "{recipe.title}". For example, "make it vegan" or "make it spicier".
          </DialogDescription>
        </DialogHeader>

        {!variationResult ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Input
                id="variationRequest"
                placeholder="e.g., Make it gluten-free"
                {...register('variationRequest')}
              />
              {errors.variationRequest && <p className="text-sm text-destructive">{errors.variationRequest.message}</p>}
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate Variation
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto pr-4">
            <h3 className="font-headline text-2xl font-bold mb-2 text-primary">{variationResult.title}</h3>
            <p className="text-sm text-muted-foreground mb-4 italic">{variationResult.description}</p>
            
            <h4 className="font-headline text-lg font-bold mt-4 mb-2">Ingredients</h4>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              {variationResult.ingredients.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>

            <h4 className="font-headline text-lg font-bold mt-4 mb-2">Steps</h4>
            <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
              {variationResult.steps.map((item, index) => (
                <li key={index} className="pl-2">{item}</li>
              ))}
            </ol>

             <DialogFooter className="mt-6">
                <Button onClick={() => setVariationResult(null)}>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Generate Another
                </Button>
             </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
