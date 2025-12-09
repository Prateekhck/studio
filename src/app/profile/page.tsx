'use client';

import { UserCircle, Sprout } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { seedDatabase } from '@/lib/seed-db';
import { useToast } from '@/hooks/use-toast';


export default function ProfilePage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleSeed = async () => {
    try {
      await seedDatabase(firestore);
      toast({
        title: 'Database Seeded!',
        description: 'The recipe data has been loaded into Firestore.',
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Could not seed database. See console for details.',
      });
    }
  };


  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">
          Your personal space in RasoiBook.
        </p>
      </header>
      <div className="flex flex-col items-center justify-center text-center pt-16">
        <UserCircle className="h-24 w-24 text-muted-foreground/30 mb-4" />
        <h2 className="font-bold text-xl">Coming Soon!</h2>
        <p className="text-muted-foreground max-w-xs mb-8">
          This is where your profile, settings, and other personal information will live.
        </p>

        <div className="border-t pt-8 w-full">
           <h3 className="text-lg font-semibold text-muted-foreground mb-4">Developer Tools</h3>
           <Button onClick={handleSeed} variant="outline">
              <Sprout className="mr-2 h-4 w-4" />
              Seed Recipe Database
            </Button>
            <p className="text-xs text-muted-foreground mt-2 max-w-xs mx-auto">
              This is a one-time action to populate the Firestore database with the initial recipe data.
            </p>
        </div>
      </div>
    </div>
  );
}
