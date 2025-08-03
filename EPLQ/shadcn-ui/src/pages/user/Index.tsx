import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/context/AuthContext';
import Navigation from '@/components/eplq/Navigation';
import { getLogger } from '@/lib/utils/logger';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import POISearch from '@/components/eplq/POISearch';
import { Shield, Search } from 'lucide-react';

const logger = getLogger('UserDashboard');

export default function UserDashboard() {
  const navigate = useNavigate();
  const { userData, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // If user is not logged in (and we're done loading), redirect to login
    if (!loading && !userData) {
      logger.info('User not authenticated, redirecting to login');
      navigate('/login');
    }
  }, [userData, loading, navigate]);

  // Don't render anything while checking authentication
  if (loading || !userData) {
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
          <h1 className="text-3xl font-bold mb-2">My Account</h1>
          <p className="text-gray-600 mb-8">
            Welcome back, {userData.displayName}
          </p>
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="search">Search</TabsTrigger>
              <TabsTrigger value="privacy">Privacy</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Account Information</CardTitle>
                  <CardDescription>Your account details and settings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium text-sm text-gray-500">Display Name</h3>
                      <p>{userData.displayName}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-sm text-gray-500">Email</h3>
                      <p>{userData.email}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-sm text-gray-500">Account Type</h3>
                      <p className="capitalize">{userData.role}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-sm text-gray-500">Member Since</h3>
                      <p>{new Date(userData.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline">Edit Profile</Button>
                </CardFooter>
              </Card>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center">
                      <Search className="h-4 w-4 mr-2" />
                      Quick Search
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Search for points of interest with our privacy-preserving technology.
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={() => setActiveTab('search')}>Search Now</Button>
                  </CardFooter>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center">
                      <Shield className="h-4 w-4 mr-2" />
                      Privacy Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      View and manage your privacy settings and encryption keys.
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" onClick={() => setActiveTab('privacy')}>
                      View Settings
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="search">
              <Card>
                <CardHeader>
                  <CardTitle>Search Points of Interest</CardTitle>
                  <CardDescription>
                    Find locations near you with secure, encrypted location data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <POISearch />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="privacy">
              <Card>
                <CardHeader>
                  <CardTitle>Privacy Settings</CardTitle>
                  <CardDescription>
                    Manage your privacy settings and encryption preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-2">About Your Privacy</h3>
                    <p className="text-gray-600">
                      EPLQ uses advanced encryption to protect your location data. Your location is never stored 
                      or processed in unencrypted form, ensuring your privacy throughout the entire search process.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Encryption Technology</h3>
                    <p className="text-gray-600">
                      We use a predicate-only encryption system for inner product range, which allows for 
                      efficient and secure location-based queries without compromising your privacy.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Data Retention</h3>
                    <p className="text-gray-600">
                      Search queries are not permanently stored. Temporary processing data is deleted after 
                      your search is complete. Your account information is stored securely and can be deleted 
                      upon request.
                    </p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline">Contact Support</Button>
                </CardFooter>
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