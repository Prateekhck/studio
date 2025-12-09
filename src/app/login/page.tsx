'use client';

import { useAuth, initiateAnonymousSignIn } from '@/firebase';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (user) {
      router.push('/profile');
    }
  }, [user, router]);

  const handleAnonymousSignIn = () => {
    initiateAnonymousSignIn(auth);
  };

  if (isUserLoading || user) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center p-4 pt-16">
      <h1 className="font-headline text-3xl font-bold mb-2">Welcome!</h1>
      <p className="text-muted-foreground max-w-xs mb-8">
        Sign in to save your favorite recipes and access them anywhere.
      </p>
      <Button onClick={handleAnonymousSignIn} size="lg">
        Sign In Anonymously
      </Button>
    </div>
  );
}
