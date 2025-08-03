import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import RegistrationForm from '@/components/eplq/RegistrationForm';
import Navigation from '@/components/eplq/Navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { getLogger } from '@/lib/utils/logger';

const logger = getLogger('RegisterPage');

export default function Register() {
  const navigate = useNavigate();
  const { userData } = useAuth();

  useEffect(() => {
    // If user is already logged in, redirect to home
    if (userData) {
      logger.info('User already logged in, redirecting to home');
      navigate('/');
    }
  }, [userData, navigate]);

  const handleRegistrationSuccess = () => {
    logger.info('Registration successful, redirecting to login');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-grow flex items-center justify-center p-4 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold">Create an Account</h1>
            <p className="text-gray-600 mt-2">
              Register to use the privacy-preserving location system
            </p>
          </div>
          
          <RegistrationForm onSuccess={handleRegistrationSuccess} />
          
          <p className="text-center mt-6 text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline font-medium">
              Sign in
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