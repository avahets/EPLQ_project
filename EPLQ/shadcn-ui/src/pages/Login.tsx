import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import LoginForm from '@/components/eplq/LoginForm';
import Navigation from '@/components/eplq/Navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getLogger } from '@/lib/utils/logger';

const logger = getLogger('LoginPage');

export default function Login() {
  const navigate = useNavigate();
  const { userData } = useAuth();

  useEffect(() => {
    // If user is already logged in, redirect to home
    if (userData) {
      logger.info('User already logged in, redirecting to home');
      navigate('/');
    }
  }, [userData, navigate]);

  const handleLoginSuccess = () => {
    logger.info('Login successful, redirecting to home');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-grow flex items-center justify-center p-4 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold">Sign in to EPLQ</h1>
            <p className="text-gray-600 mt-2">
              Enter your details to access the privacy-preserving location system
            </p>
          </div>
          
          <LoginForm onSuccess={handleLoginSuccess} />
          
          <p className="text-center mt-6 text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline font-medium">
              Register
            </Link>
          </p>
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