'use client';

import { useAuth, useUser, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, LogIn, UserCircle, Shield } from 'lucide-react';
import Link from 'next/link';
import { seedDatabase } from '@/lib/seed-db';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ADMIN_UID } from '@/lib/admin';

export default function ProfilePage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const setupAuthorAndSeed = async () => {
      if (user && firestore && !user.isAnonymous) {
        const authorRef = doc(firestore, 'authors', user.uid);
        const authorSnap = await getDoc(authorRef);
        if (!authorSnap.exists()) {
          setIsSeeding(true);
          try {
            // Create author profile
            await setDoc(authorRef, {
              id: user.uid,
              name: user.displayName || 'New Author',
              bio: `Recipes by ${user.displayName || 'a new user'}.`
            });
            // Seed database
            await seedDatabase(user.uid);
            toast({
              title: 'Welcome & Recipes Added!',
              description: 'Your author profile has been created and some starter recipes have been added.',
            });
          } catch (error: any) => {
            console.error('Failed to create author or seed database:', error);
            toast({
              variant: 'destructive',
              title: 'Setup Failed',
              description: error.message || 'Could not set up your account.',
            });
          } finally {
            setIsSeeding(false);
          }
        }
      }
    };
    setupAuthorAndSeed();
  }, [user, firestore, toast]);


  const handleLogout = () => {
    if (auth) {
      auth.signOut();
    }
  };

  const isLoading = isUserLoading || isSeeding || !isClient;
  
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">{isSeeding ? 'Setting up your account...' : 'Loading...'}</p>
      </div>
    );
  }

  const isUserAdmin = user?.uid === ADMIN_UID;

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
          <div className="flex flex-col gap-4 w-full max-w-xs">
             {isUserAdmin && (
              <Button asChild>
                <Link href="/admin">
                  <Shield className="mr-2 h-5 w-5" />
                  Admin Panel
                </Link>
              </Button>
            )}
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
