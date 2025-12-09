'use client';

import { UserCircle } from 'lucide-react';

export default function ProfilePage() {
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
      </div>
    </div>
  );
}
