'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format, addDays, startOfToday } from 'date-fns';
import { Loader2, CalendarHeart, LogIn, CalendarDays, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { attachRecipeImage, type Recipe, type MealPlan } from '@/lib/recipes';

// Helper to create the date range for the current week
const getWeekDateRange = () => {
  const today = startOfToday();
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  return dates.map(date => format(date, 'yyyy-MM-dd'));
};

const MealTypeCard = ({ title, plans, allRecipes }: { title: string, plans: MealPlan[], allRecipes: Recipe[] }) => {
    if (plans.length === 0) {
      return null; // Don't render the card if there are no plans for this meal type
    }
  
    const populatedPlans = plans.map(plan => {
      const recipeDetails = allRecipes.find(r => r.id === plan.recipeId);
      return { ...plan, recipe: recipeDetails ? attachRecipeImage(recipeDetails) : undefined };
    }).filter(p => p.recipe);
  
    return (
      <div className="mb-4">
        <h3 className="font-bold text-lg mb-2">{title}</h3>
        <div className="space-y-3">
          {populatedPlans.map(({ id, recipe }) => (
            recipe && (
              <Link key={id} href={`/recipe/${recipe.id}`} className="group">
                <div className="flex items-center gap-3 bg-muted/50 p-2 rounded-lg transition-all hover:bg-muted">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md">
                        {recipe.image && (
                            <Image
                                src={recipe.image.imageUrl}
                                alt={recipe.title}
                                fill
                                className="object-cover"
                            />
                        )}
                    </div>
                    <div className="flex-grow">
                        <p className="font-semibold truncate">{recipe.title}</p>
                        <p className="text-sm text-muted-foreground truncate">{recipe.title_hindi}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"/>
                </div>
              </Link>
            )
          ))}
        </div>
      </div>
    );
};
  

export default function PlannerPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [weekDates] = useState(getWeekDateRange);

  // Fetch all recipes once to avoid multiple reads
  const recipesQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'recipes') : null),
    [firestore]
  );
  const { data: allRecipesData, isLoading: areRecipesLoading } = useCollection<Recipe>(recipesQuery);

  // Fetch meal plans for the current user for the upcoming week
  const mealPlansQuery = useMemoFirebase(
    () =>
      user && firestore
        ? query(
            collection(firestore, `users/${user.uid}/meal_plans`),
            where('date', '>=', weekDates[0]),
            where('date', '<=', weekDates[weekDates.length - 1])
          )
        : null,
    [user, firestore, weekDates]
  );
  const { data: mealPlans, isLoading: arePlansLoading } = useCollection<MealPlan>(mealPlansQuery);

  const isLoading = isUserLoading || areRecipesLoading || arePlansLoading;

  const plansByDay = useMemo(() => {
    if (!mealPlans) return {};
    return mealPlans.reduce((acc, plan) => {
      (acc[plan.date] = acc[plan.date] || []).push(plan);
      return acc;
    }, {} as Record<string, MealPlan[]>);
  }, [mealPlans]);

  const allRecipes = useMemo(() => {
    return allRecipesData || [];
  }, [allRecipesData]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center pt-16 text-center p-4 h-full">
        <CalendarHeart className="mb-4 h-24 w-24 text-muted-foreground/30" />
        <h2 className="text-xl font-bold">Plan Your Meals</h2>
        <p className="mb-8 max-w-xs text-muted-foreground">
          Log in to create your personal weekly meal plan.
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

  const hasAnyPlans = mealPlans && mealPlans.length > 0;

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Weekly Meal Planner</h1>
        <p className="text-muted-foreground">Your plan for the next 7 days.</p>
      </header>
      
      {!hasAnyPlans && !isLoading && (
        <div className="flex flex-col items-center justify-center text-center pt-16">
            <CalendarDays className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h2 className="font-bold text-xl">Your Planner is Empty</h2>
            <p className="text-muted-foreground max-w-xs mb-4">
                Add recipes to your plan to see them here.
            </p>
            <Button asChild>
                <Link href="/">
                    Browse Recipes
                </Link>
            </Button>
        </div>
      )}

      {hasAnyPlans && (
          <div className="space-y-6">
          {weekDates.map((dateStr) => {
              const plansForDay = plansByDay[dateStr] || [];
              const day = format(new Date(dateStr), 'eeee');
              const dateDisplay = format(new Date(dateStr), 'do MMMM');
  
              const breakfastPlans = plansForDay.filter(p => p.mealType === 'Breakfast');
              const lunchPlans = plansForDay.filter(p => p.mealType === 'Lunch');
              const dinnerPlans = plansForDay.filter(p => p.mealType === 'Dinner');

              if(plansForDay.length === 0) return null;
  
              return (
              <Card key={dateStr} className="overflow-hidden">
                  <CardHeader className="bg-primary/10 p-4">
                      <CardTitle className="text-xl flex justify-between items-center">
                          <span>{day}</span>
                          <span className="text-base font-normal text-muted-foreground">{dateDisplay}</span>
                      </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                      <MealTypeCard title="Breakfast" plans={breakfastPlans} allRecipes={allRecipes} />
                      <MealTypeCard title="Lunch" plans={lunchPlans} allRecipes={allRecipes} />
                      <MealTypeCard title="Dinner" plans={dinnerPlans} allRecipes={allrecipes} />
                  </CardContent>
              </Card>
              );
          })}
          </div>
      )}

    </div>
  );
}
