'use client';

import { useEffect } from 'react';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, LogIn, UserCircle } from 'lucide-react';
import Link from 'next/link';
import { seedDatabase } from '@/lib/seed-db';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { doc, setDoc } from 'firebase/firestore';

export default function ProfilePage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const authorRef = useMemoFirebase(
    () => (firestore && user ? doc(firestore, 'authors', user.uid) : null),
    [firestore, user]
  );
  const { data: author, isLoading: isAuthorLoading } = useDoc(authorRef);

  useEffect(() => {
    if (user && !isAuthorLoading && !author && firestore) {
      const setupAuthorAndSeed = async () => {
        try {
          // 1. Create author document
          const newAuthor = {
            id: user.uid,
            name: user.displayName || 'Anonymous Chef',
            bio: 'A passionate cook sharing my creations!',
          };
          await setDoc(authorRef!, newAuthor);

          // 2. Seed database with recipes for this new author
          await seedDatabase(user.uid);
          
          toast({
            title: 'Welcome!',
            description: 'Your profile is created and we\'ve added some starter recipes for you.',
          });
        } catch (e: any) {
          console.error("Error setting up author and seeding DB:", e);
          toast({
            variant: 'destructive',
            title: 'Setup Failed',
            description: e.message || 'Could not initialize your account and recipes.',
          });
        }
      };

      setupAuthorAndSeed();
    }
  }, [user, isAuthorLoading, author, firestore, toast, authorRef]);


  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
  };

  const isLoading = isUserLoading || isAuthorLoading;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">
          Your personal space in RasoiBook.
        </p>
      </header>
      {user ? (
        <div className="flex flex-col items-center justify-center pt-16 text-center">
          <Avatar className="h-24 w-24 mb-4">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
            <AvatarFallback>
              <UserCircle className="h-24 w-24 text-muted-foreground/30" />
            </AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-bold">Welcome, {user.displayName || 'Guest'}!</h2>
          
          {user.isAnonymous ? (
            <p className="mb-4 max-w-xs text-muted-foreground">
              You are signed in with a temporary anonymous account.
            </p>
          ) : (
             <p className="mb-4 max-w-xs text-muted-foreground">
              {user.email}
            </p>
          )}

          <p className="mb-8 max-w-xs text-sm text-muted-foreground">
            User ID: {user.uid}
          </p>
          <div className="flex flex-col gap-4">
            <Button variant="outline" onClick={handleLogout}>
              Log Out
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center pt-16 text-center">
          <UserCircle className="mb-4 h-24 w-24 text-muted-foreground/30" />
          <h2 className="text-xl font-bold">You are not logged in.</h2>
          <p className="mb-8 max-w-xs text-muted-foreground">
            Log in to save recipes and see your profile.
          </p>
          <Button asChild size="lg">
            <Link href="/login">
              <LogIn className="mr-2 h-5 w-5" />
              Go to Login
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
