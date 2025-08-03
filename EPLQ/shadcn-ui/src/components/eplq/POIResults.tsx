import { POI } from '@/lib/firebase/poi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface POIResultsProps {
  pois: POI[];
}

export default function POIResults({ pois }: POIResultsProps) {
  if (!pois.length) {
    return (
      <div className="text-center p-6 bg-gray-50 rounded-md">
        <h3 className="text-lg font-medium text-gray-600">No results found</h3>
        <p className="text-gray-500">Try expanding your search radius or searching in a different area</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {pois.map((poi) => (
        <Card key={poi.id} className="overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">{poi.name}</CardTitle>
              <Badge variant="outline" className="bg-white/20 text-white">
                {poi.category}
              </Badge>
            </div>
            <CardDescription className="text-blue-100">
              {new Date(poi.createdAt).toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-sm text-gray-600 mb-3">{poi.description}</p>
            
            {poi.tags && poi.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {poi.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}