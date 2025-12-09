'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addDays, format } from 'date-fns';
import { Calendar as CalendarIcon, Loader2, AlertCircle } from 'lucide-react';

import { useUser, useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';
import type { Recipe } from '@/lib/recipes';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

const mealPlanSchema = z.object({
  date: z.date({ required_error: 'Please select a date.' }),
  mealType: z.enum(['Breakfast', 'Lunch', 'Dinner'], {
    required_error: 'Please select a meal type.',
  }),
});

type MealPlanFormValues = z.infer<typeof mealPlanSchema>;

interface AddToMealPlanDialogProps {
  recipe: Recipe;
  children: React.ReactNode;
}

export default function AddToMealPlanDialog({ recipe, children }: AddToMealPlanDialogProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<MealPlanFormValues>({
    resolver: zodResolver(mealPlanSchema),
  });

  const selectedDate = watch('date');

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      reset();
    }
  };

  const onSubmit: SubmitHandler<MealPlanFormValues> = async (data) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Not Logged In',
        description: 'You must be logged in to create a meal plan.',
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const mealPlansCollection = collection(firestore, `users/${user.uid}/meal_plans`);
      const newPlanRef = doc(mealPlansCollection);
      
      const newPlan = {
        id: newPlanRef.id,
        userId: user.uid,
        recipeId: recipe.id,
        date: format(data.date, 'yyyy-MM-dd'),
        mealType: data.mealType,
      };

      await addDocumentNonBlocking(mealPlansCollection, newPlan);

      toast({
        title: 'Recipe Added to Plan!',
        description: `${recipe.title} has been added to your meal plan.`,
      });
      handleOpenChange(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Could not add recipe to your plan.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild onClick={(e) => {
        // Prevent parent link navigation
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(true);
      }}>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add to Meal Plan</DialogTitle>
          <DialogDescription>Add "{recipe.title}" to your weekly planner.</DialogDescription>
        </DialogHeader>

        {!user ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You must be logged in to add recipes to your meal plan.
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !selectedDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'PPP') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => setValue('date', date as Date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.date && (
                <p className="text-sm text-destructive">{errors.date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Select onValueChange={(value) => setValue('mealType', value as 'Breakfast' | 'Lunch' | 'Dinner')}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a meal type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Breakfast">Breakfast</SelectItem>
                  <SelectItem value="Lunch">Lunch</SelectItem>
                  <SelectItem value="Dinner">Dinner</SelectItem>
                </SelectContent>
              </Select>
              {errors.mealType && (
                <p className="text-sm text-destructive">{errors.mealType.message}</p>
              )}
            </div>
            
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add to Plan
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
