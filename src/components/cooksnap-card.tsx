'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { User } from 'lucide-react';
import type { Cooksnap } from '@/lib/recipes';

interface CooksnapCardProps {
  cooksnap: Cooksnap;
}

export default function CooksnapCard({ cooksnap }: CooksnapCardProps) {
  const timeAgo = cooksnap.createdAt
    ? formatDistanceToNow(new Date(cooksnap.createdAt.seconds * 1000), { addSuffix: true })
    : '';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3 space-y-0 p-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={cooksnap.userPhotoUrl || undefined} alt={cooksnap.userDisplayName} />
          <AvatarFallback>
            <User />
          </AvatarFallback>
        </Avatar>
        <div className="grid gap-0.5">
          <CardTitle className="text-base font-semibold">{cooksnap.userDisplayName}</CardTitle>
          <CardDescription className="text-xs">{timeAgo}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative aspect-video w-full">
          <Image
            src={cooksnap.imageUrl}
            alt={`Cooksnap by ${cooksnap.userDisplayName}`}
            fill
            className="object-cover"
          />
        </div>
        {cooksnap.comment && (
            <p className="p-4 text-sm text-muted-foreground italic">"{cooksnap.comment}"</p>
        )}
      </CardContent>
    </Card>
  );
}
