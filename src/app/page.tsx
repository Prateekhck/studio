import RecipeCard from '@/components/recipe-card';
import { recipes, type Recipe } from '@/lib/recipes';

export default function Home() {
  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-4xl font-bold text-primary">RasoiBook</h1>
        <p className="text-muted-foreground">Your Pocket Recipe Guide</p>
      </header>
      <div className="grid grid-cols-2 gap-4">
        {recipes.map((recipe: Recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}
