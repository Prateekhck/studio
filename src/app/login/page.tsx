'use client';

import {
  useAuth,
  initiateAnonymousSignIn,
  initiateGoogleSignIn,
} from '@/firebase';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10Z" />
      <path d="M12 22c-2.03 0-3.87-.6-5.36-1.66" />
      <path d="M12 2c2.03 0 3.87.6 5.36 1.66" />
      <path d="M2 12h20" />
      <path d="M12 2a13.3 13.3 0 0 1 0 20 13.3 13.3 0 0 1 0-20" />
    </svg>
  );
}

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
    if (auth) initiateAnonymousSignIn(auth);
  };
  
  const handleGoogleSignIn = () => {
    if (auth) initiateGoogleSignIn(auth);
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
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Button onClick={handleGoogleSignIn} size="lg" variant="outline">
          <GoogleIcon className="mr-2 h-5 w-5" />
          Sign In with Google
        </Button>
        <Button onClick={handleAnonymousSignIn} size="lg" variant="secondary">
          Sign In Anonymously
        </Button>
      </div>
    </div>
  );
}