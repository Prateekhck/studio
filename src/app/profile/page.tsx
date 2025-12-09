'use client';

import { useAuth, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, LogIn, UserCircle } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  const handleLogout = () => {
    auth.signOut();
  };

  if (isUserLoading) {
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
          <UserCircle className="mb-4 h-24 w-24 text-muted-foreground/30" />
          <h2 className="text-xl font-bold">Welcome!</h2>
          <p className="mb-4 max-w-xs text-muted-foreground">
            You are signed in with a temporary anonymous account.
          </p>
          <p className="mb-8 max-w-xs text-sm text-muted-foreground">
            User ID: {user.uid}
          </p>
          <Button variant="outline" onClick={handleLogout}>
            Log Out
          </Button>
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
