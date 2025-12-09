import type { Recipe } from '@/lib/recipes';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import VegIndicator from './veg-indicator';
import ShareButton from './share-button';
import { Button } from './ui/button';
import { ArrowRight } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
}

export default function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <Link href={`/recipe/${recipe.id}`} className="group block">
      <Card className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1">
        <CardContent className="p-0">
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
          <div className="p-3">
            <h3 className="font-headline font-bold truncate">{recipe.title}</h3>
            <div className="mt-2 flex items-center justify-between">
              <ShareButton title={recipe.title} id={recipe.id} />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground group-hover:text-primary">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
