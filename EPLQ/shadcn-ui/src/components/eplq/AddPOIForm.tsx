import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/lib/context/AuthContext';
import { addPOI, POI } from '@/lib/firebase/poi';
import { getLogger } from '@/lib/utils/logger';

const logger = getLogger('AddPOIForm');

const poiSchema = z.object({
  name: z.string().min(2, 'Name is required and must be at least 2 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  category: z.string().min(2, 'Category is required'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  isPublic: z.boolean(),
  tags: z.string().optional(),
});

type POIFormValues = z.infer<typeof poiSchema>;

interface AddPOIFormProps {
  onSuccess?: () => void;
}

export default function AddPOIForm({ onSuccess }: AddPOIFormProps) {
  const { userData } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<POIFormValues>({
    resolver: zodResolver(poiSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      latitude: 0,
      longitude: 0,
      isPublic: true,
      tags: '',
    },
  });

  const onSubmit = async (data: POIFormValues) => {
    logger.info('Add POI form submitted');
    
    if (!userData) {
      setError('You must be logged in to add a POI');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Process tags
      const tagsList = data.tags ? 
        data.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : 
        [];
      
      const poi: POI = {
        name: data.name,
        description: data.description,
        category: data.category,
        latitude: data.latitude,
        longitude: data.longitude,
        isPublic: data.isPublic,
        tags: tagsList,
        createdAt: Date.now(),
        createdBy: userData.uid
      };
      
      await addPOI(poi);
      logger.info('POI added successfully');
      
      reset();
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add POI. Please try again.';
      logger.error('Error adding POI:', error);
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Add Point of Interest</CardTitle>
        <CardDescription>Add a new location to the system</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Location name"
                {...register('name')}
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                placeholder="e.g., Restaurant, Park, Museum"
                {...register('category')}
                className={errors.category ? 'border-red-500' : ''}
              />
              {errors.category && <p className="text-sm text-red-500">{errors.category.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe this location..."
              {...register('description')}
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                placeholder="e.g., 37.7749"
                {...register('latitude', { valueAsNumber: true })}
                className={errors.latitude ? 'border-red-500' : ''}
              />
              {errors.latitude && <p className="text-sm text-red-500">{errors.latitude.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                placeholder="e.g., -122.4194"
                {...register('longitude', { valueAsNumber: true })}
                className={errors.longitude ? 'border-red-500' : ''}
              />
              {errors.longitude && <p className="text-sm text-red-500">{errors.longitude.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              placeholder="e.g., food, outdoor, family-friendly"
              {...register('tags')}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch id="isPublic" {...register('isPublic')} />
            <Label htmlFor="isPublic">Make this POI public</Label>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Adding POI...' : 'Add POI'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}