import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { searchPOIs, POI } from '@/lib/firebase/poi';
import { getLogger } from '@/lib/utils/logger';
import POIResults from './POIResults';

const logger = getLogger('POISearch');

const searchSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radius: z.number().min(0.1).max(50),
});

type SearchFormValues = z.infer<typeof searchSchema>;

export default function POISearch() {
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<POI[]>([]);
  const [searched, setSearched] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      latitude: 37.7749, // Default to San Francisco
      longitude: -122.4194,
      radius: 5,
    },
  });

  const radius = watch('radius');

  const onSubmit = async (data: SearchFormValues) => {
    logger.info(`Searching POIs at (${data.latitude}, ${data.longitude}) with radius ${data.radius}km`);
    setIsSearching(true);
    setError(null);
    setResults([]);
    
    try {
      const pois = await searchPOIs(data.latitude, data.longitude, data.radius);
      setResults(pois);
      setSearched(true);
      logger.info(`Found ${pois.length} POIs`);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to search POIs. Please try again.';
      logger.error('Search error:', error);
      setError(errorMessage);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSliderChange = (value: number[]) => {
    setValue('radius', value[0]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Search Points of Interest</CardTitle>
          <CardDescription>Find locations near a specific point</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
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
              <div className="flex justify-between">
                <Label htmlFor="radius">Search Radius (km): {radius.toFixed(1)}</Label>
              </div>
              <Slider
                onValueChange={handleSliderChange}
                defaultValue={[5]}
                max={50}
                min={0.1}
                step={0.1}
                className="my-4"
              />
              {errors.radius && <p className="text-sm text-red-500">{errors.radius.message}</p>}
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSearching}>
              {isSearching ? 'Searching...' : 'Search'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {searched && (
        <div className="mt-6">
          <h3 className="text-lg font-medium mb-4">
            {results.length ? `Found ${results.length} locations` : 'No locations found'}
          </h3>
          <POIResults pois={results} />
        </div>
      )}
    </div>
  );
}