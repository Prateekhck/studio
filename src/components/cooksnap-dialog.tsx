'use client';

import { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser, useFirestore, useFirebaseApp } from '@/firebase';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const cooksnapSchema = z.object({
  comment: z.string().max(280, 'Comment must be 280 characters or less.').optional(),
  image: z
    .any()
    .refine((files) => files?.length === 1, 'An image is required.'),
});

type CooksnapFormValues = z.infer<typeof cooksnapSchema>;

interface CooksnapDialogProps {
  recipeId: string;
  recipeTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export default function CooksnapDialog({
  recipeId,
  recipeTitle,
  open,
  onOpenChange,
  children
}: CooksnapDialogProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const firebaseApp = useFirebaseApp();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<CooksnapFormValues>({
    resolver: zodResolver(cooksnapSchema),
  });
  
  const imageFiles = watch('image');

  // Generate preview URL for selected image
  useEffect(() => {
    if (imageFiles && imageFiles.length > 0) {
      const file = imageFiles[0];
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      
      // Cleanup function to revoke the object URL
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [imageFiles]);


  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      reset();
      setPreviewUrl(null);
    }
    onOpenChange(isOpen);
  };

  const onSubmit: SubmitHandler<CooksnapFormValues> = async (data) => {
    if (!user || !firestore || !firebaseApp) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to post a Cooksnap.',
      });
      return;
    }
    if (!data.image || data.image.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Image Required',
        description: 'Please select an image to upload.',
      });
      return;
    }
    
    setIsSubmitting(true);
    const file = data.image[0];

    try {
        // 1. Upload image to Firebase Storage
        const storage = getStorage(firebaseApp);
        const storageRef = ref(storage, `cooksnaps/${recipeId}/${user.uid}_${Date.now()}_${file.name}`);
        const uploadResult = await uploadBytes(storageRef, file);
        const imageUrl = await getDownloadURL(uploadResult.ref);

        // 2. Add Cooksnap document to Firestore
        const cooksnapsCollection = collection(firestore, `recipes/${recipeId}/cooksnaps`);
        
        const newCooksnapRef = doc(cooksnapsCollection);

        await addDoc(cooksnapsCollection, {
            id: newCooksnapRef.id,
            recipeId,
            imageUrl,
            userId: user.uid,
            userDisplayName: user.displayName || 'Anonymous',
            userPhotoUrl: user.photoURL || null,
            comment: data.comment || '',
            createdAt: serverTimestamp(),
        });

        toast({
            title: 'Cooksnap Posted!',
            description: `Thanks for sharing your creation for ${recipeTitle}.`,
        });

        handleOpenChange(false); // Close dialog on success

    } catch (error: any) {
        console.error("Error posting cooksnap:", error);
        toast({
            variant: 'destructive',
            title: 'Uh oh! Something went wrong.',
            description: error.message || 'Could not post your Cooksnap.',
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {children}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Post a Cooksnap for {recipeTitle}</DialogTitle>
          <DialogDescription>
            Show everyone how your creation turned out!
          </DialogDescription>
        </DialogHeader>

        {!user ? (
             <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                 You must be logged in to post a Cooksnap.
                </AlertDescription>
            </Alert>
        ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="image">Your Photo</Label>
            {previewUrl ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previewUrl} alt="Image preview" className="h-full w-full object-cover" />
                </div>
            ) : (
                <div className="flex aspect-video w-full items-center justify-center rounded-md border-2 border-dashed">
                    <div className="text-center text-muted-foreground">
                        <ImageIcon className="mx-auto h-10 w-10" />
                        <p>Image Preview</p>
                    </div>
                </div>
            )}
            <Input id="image" type="file" accept="image/*" {...register('image')} />
            {errors.image && <p className="text-sm text-destructive">{typeof errors.image.message === 'string' && errors.image.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Comment (Optional)</Label>
            <Textarea id="comment" placeholder="How did it go? Any tips?" {...register('comment')} />
            {errors.comment && <p className="text-sm text-destructive">{errors.comment.message}</p>}
          </div>

          <DialogFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Post Cooksnap
            </Button>
          </DialogFooter>
        </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
