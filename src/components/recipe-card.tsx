import type { Recipe } from '@/lib/recipes';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import VegIndicator from './veg-indicator';
import AddToMealPlanDialog from './add-to-meal-plan-dialog';
import { Button } from './ui/button';
import { CalendarPlus } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
}

export default function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <Card className="group overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 flex flex-col">
      <Link href={`/recipe/${recipe.id}`} className="block">
        <div className="relative h-32 w-full">
          {recipe.image && (
            <Image
              src={recipe.image.imageUrl}
              alt={recipe.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              data-ai-hint={recipe.image.imageHint}
            />
          )}
          <div className="absolute right-2 top-2">
            <VegIndicator isVeg={recipe.is_veg} />
          </div>
        </div>
      </Link>
      <div className="p-3 flex flex-col flex-grow">
        <Link href={`/recipe/${recipe.id}`} className="block flex-grow">
          <h3 className="font-headline font-bold truncate">{recipe.title}</h3>
          <p className="text-sm text-muted-foreground truncate">{recipe.title_hindi}</p>
        </Link>
        <div className="mt-2 flex items-center justify-end">
            <AddToMealPlanDialog recipe={recipe}>
              <Button variant="outline" size="sm" className="gap-2">
                <CalendarPlus className="h-4 w-4"/>
                Add to Plan
              </Button>
            </AddToMealPlanDialog>
        </div>
      </div>
    </Card>
  );
}
