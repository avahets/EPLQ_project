import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { 
  getCurrentUser, 
  setupAuthListener, 
  signIn as authSignIn, 
  signOut as authSignOut,
  registerUser as authRegisterUser,
  UserData,
  UserRole
} from '../firebase/auth';
import { getLogger } from '../utils/logger';

const logger = getLogger('AuthContext');

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<UserData>;
  signOut: () => Promise<void>;
  registerUser: (email: string, password: string, displayName: string, role: UserRole) => Promise<UserData>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    logger.info('Setting up auth listener');
    
    const unsubscribe = setupAuthListener(async (authUser) => {
      setLoading(true);
      setError(null);
      
      logger.info(`Auth state changed: user ${authUser ? 'signed in' : 'signed out'}`);
      
      if (authUser) {
        // User is signed in
        setUser(authUser);
        
        try {
          // Get user data from Firestore
          const userData = await getCurrentUser();
          setUserData(userData);
        } catch (error) {
          logger.error('Error getting user data:', error);
          setError('Failed to load user data');
        }
      } else {
        // User is signed out
        setUser(null);
        setUserData(null);
      }
      
      setLoading(false);
    });
    
    return () => {
      logger.info('Cleaning up auth listener');
      unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    logger.info(`Signing in user: ${email}`);
    setLoading(true);
    setError(null);
    
    try {
      const userData = await authSignIn(email, password);
      setUserData(userData);
      setLoading(false);
      logger.info(`User signed in successfully: ${userData.uid}`);
      return userData;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to sign in';
      logger.error('Sign in error:', error);
      setError(errorMessage);
      setLoading(false);
      throw error;
    }
  };

  const signOut = async () => {
    logger.info('Signing out user');
    setLoading(true);
    setError(null);
    
    try {
      await authSignOut();
      setLoading(false);
      logger.info('User signed out successfully');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to sign out';
      logger.error('Sign out error:', error);
      setError(errorMessage);
      setLoading(false);
      throw error;
    }
  };

  const registerUser = async (email: string, password: string, displayName: string, role: UserRole) => {
    logger.info(`Registering user: ${email} with role: ${role}`);
    setLoading(true);
    setError(null);
    
    try {
      const userData = await authRegisterUser(email, password, displayName, role);
      setLoading(false);
      logger.info(`User registered successfully: ${userData.uid}`);
      return userData;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to register user';
      logger.error('Registration error:', error);
      setError(errorMessage);
      setLoading(false);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      userData, 
      loading, 
      error, 
      signIn, 
      signOut,
      registerUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};