'use client';

import { Share2 } from 'lucide-react';
import { Button } from './ui/button';

interface ShareButtonProps {
  title: string;
  id: string;
}

export default function ShareButton({ title, id }: ShareButtonProps) {
  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const url = `${window.location.origin}/recipe/${id}`;
    const text = `Check out this amazing recipe for ${title} on RasoiBook! 😋\n\n${url}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
      <Share2 className="h-4 w-4" />
      <span>Share</span>
    </Button>
  );
}
