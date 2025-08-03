import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/eplq/Navigation';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-grow flex items-center justify-center p-4 bg-gray-50">
        <div className="text-center">
          <h1 className="text-6xl font-extrabold text-gray-900 mb-6">404</h1>
          <h2 className="text-3xl font-semibold text-gray-800 mb-4">Page Not Found</h2>
          <p className="text-gray-600 max-w-md mx-auto mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
          
          <Button asChild>
            <Link to="/">Return Home</Link>
          </Button>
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