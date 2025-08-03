import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/context/AuthContext';
import Navigation from '@/components/eplq/Navigation';
import AddPOIForm from '@/components/eplq/AddPOIForm';
import { getAllPOIs, POI, deletePOI } from '@/lib/firebase/poi';
import { getLogger } from '@/lib/utils/logger';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, AlertCircle, Info } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const logger = getLogger('AdminDashboard');

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { userData, loading } = useAuth();
  const [pois, setPOIs] = useState<POI[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('pois');
  const [refreshCounter, setRefreshCounter] = useState(0);

  useEffect(() => {
    // If user is not logged in or not an admin, redirect
    if (!loading) {
      if (!userData) {
        logger.info('User not authenticated, redirecting to login');
        navigate('/login');
      } else if (userData.role !== 'admin') {
        logger.info('User not authorized as admin, redirecting to home');
        navigate('/');
      }
    }
  }, [userData, loading, navigate]);

  useEffect(() => {
    const loadPOIs = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const data = await getAllPOIs();
        setPOIs(data);
        logger.info(`Loaded ${data.length} POIs`);
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load POIs';
        logger.error('Error loading POIs:', error);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (userData && userData.role === 'admin') {
      loadPOIs();
    }
  }, [userData, refreshCounter]);

  const handleAddPOISuccess = () => {
    setRefreshCounter(prev => prev + 1);
  };

  const handleDeletePOI = async (id: string) => {
    try {
      await deletePOI(id);
      logger.info(`Deleted POI with ID: ${id}`);
      setRefreshCounter(prev => prev + 1);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete POI';
      logger.error(`Error deleting POI with ID ${id}:`, error);
      setError(errorMessage);
    }
  };

  // Don't render anything while checking authentication
  if (loading || !userData || userData.role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <div className="flex-grow flex items-center justify-center">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-grow p-4 bg-gray-50">
        <div className="container mx-auto py-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-600 mb-8">
            Manage the EPLQ system and encrypted location data
          </p>
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="pois">Points of Interest</TabsTrigger>
              <TabsTrigger value="add">Add New POI</TabsTrigger>
              <TabsTrigger value="stats">System Stats</TabsTrigger>
            </TabsList>
            
            <TabsContent value="pois">
              <Card>
                <CardHeader>
                  <CardTitle>Manage Points of Interest</CardTitle>
                  <CardDescription>
                    View and manage all POIs in the system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-md mb-4 flex items-start">
                      <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                      <p>{error}</p>
                    </div>
                  )}
                  
                  {isLoading ? (
                    <div className="text-center py-8">Loading POIs...</div>
                  ) : (
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Created At</TableHead>
                            <TableHead>Public</TableHead>
                            <TableHead className="w-[80px]">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pois.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center h-24">
                                No POIs found. Add some to get started.
                              </TableCell>
                            </TableRow>
                          ) : (
                            pois.map((poi) => (
                              <TableRow key={poi.id}>
                                <TableCell className="font-medium">{poi.name}</TableCell>
                                <TableCell>{poi.category}</TableCell>
                                <TableCell>{new Date(poi.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell>
                                  <Badge variant={poi.isPublic ? "default" : "outline"}>
                                    {poi.isPublic ? "Yes" : "No"}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="icon" className="text-red-500">
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Delete Point of Interest</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete "{poi.name}"? This action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction 
                                          className="bg-red-500 hover:bg-red-600"
                                          onClick={() => poi.id && handleDeletePOI(poi.id)}
                                        >
                                          Delete
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline" onClick={() => setRefreshCounter(prev => prev + 1)}>
                    Refresh
                  </Button>
                  <Button onClick={() => setActiveTab('add')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New POI
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="add">
              <Card>
                <CardHeader>
                  <CardTitle>Add New Point of Interest</CardTitle>
                  <CardDescription>
                    Add a new location to the encrypted database
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AddPOIForm onSuccess={handleAddPOISuccess} />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="stats">
              <Card>
                <CardHeader>
                  <CardTitle>System Statistics</CardTitle>
                  <CardDescription>
                    View statistics about the EPLQ system
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-3xl font-bold">{pois.length}</div>
                          <p className="text-sm text-gray-500 mt-1">Total POIs</p>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-3xl font-bold">
                            {pois.filter(p => p.isPublic).length}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">Public POIs</p>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-3xl font-bold">
                            {pois.filter(p => !p.isPublic).length}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">Private POIs</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div className="bg-blue-50 rounded-md p-4 flex items-start">
                    <Info className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-medium text-blue-800 mb-1">About the Encryption System</h3>
                      <p className="text-sm text-blue-700">
                        EPLQ uses a predicate-only encryption system for inner product range combined with a 
                        privacy-preserving tree index structure. This allows efficient spatial range queries 
                        while maintaining strong privacy guarantees for all location data.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <footer className="bg-white py-4 border-t">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-gray-600">
            © {new Date().getFullYear()} EPLQ System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}