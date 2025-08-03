import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '@/components/eplq/Navigation';
import POISearch from '@/components/eplq/POISearch';
import { useAuth } from '@/lib/context/AuthContext';
import { getLogger } from '@/lib/utils/logger';

const logger = getLogger('SearchPage');

export default function Search() {
  const navigate = useNavigate();
  const { userData, loading } = useAuth();

  useEffect(() => {
    // If user is not logged in (and we're done loading), redirect to login
    if (!loading && !userData) {
      logger.info('User not authenticated, redirecting to login');
      navigate('/login');
    }
  }, [userData, loading, navigate]);

  // Don't render anything while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <div className="flex-grow flex items-center justify-center">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render the actual page if not authenticated
  if (!userData) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-grow p-4 bg-gray-50">
        <div className="container mx-auto py-8">
          <h1 className="text-3xl font-bold mb-6">Search Points of Interest</h1>
          <p className="text-gray-600 mb-8">
            Search for locations near you with our privacy-preserving technology.
            Your location data is encrypted throughout the entire process.
          </p>
          
          <POISearch />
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