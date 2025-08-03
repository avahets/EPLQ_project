import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './config';
import { getLogger } from '../utils/logger';

const logger = getLogger('Auth Service');

export type UserRole = 'admin' | 'user';

export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: number;
  lastLogin: number;
}

/**
 * Register a new user
 * @param email User's email
 * @param password User's password
 * @param displayName User's display name
 * @param role User's role (admin or user)
 * @returns User data
 */
export const registerUser = async (
  email: string, 
  password: string, 
  displayName: string, 
  role: UserRole = 'user'
): Promise<UserData> => {
  logger.info(`Registering new user with email: ${email} and role: ${role}`);
  
  try {
    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Update profile with display name
    await updateProfile(user, { displayName });
    
    // Current timestamp
    const timestamp = Date.now();
    
    // Create user document in Firestore
    const userData: UserData = {
      uid: user.uid,
      email: user.email || email,
      displayName,
      role,
      createdAt: timestamp,
      lastLogin: timestamp
    };
    
    await setDoc(doc(db, 'users', user.uid), userData);
    
    logger.info(`User registered successfully: ${user.uid}`);
    return userData;
  } catch (error) {
    logger.error('Error registering user:', error);
    throw error;
  }
};

/**
 * Sign in an existing user
 * @param email User's email
 * @param password User's password
 * @returns User data
 */
export const signIn = async (email: string, password: string): Promise<UserData> => {
  logger.info(`Signing in user: ${email}`);
  
  try {
    // Sign in with Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDoc.exists()) {
      logger.error(`User document not found for UID: ${user.uid}`);
      throw new Error('User data not found');
    }
    
    const userData = userDoc.data() as UserData;
    
    // Update last login
    await setDoc(
      doc(db, 'users', user.uid), 
      { lastLogin: Date.now() }, 
      { merge: true }
    );
    
    logger.info(`User signed in successfully: ${user.uid}`);
    return userData;
  } catch (error) {
    logger.error('Error signing in user:', error);
    throw error;
  }
};

/**
 * Sign out the current user
 */
export const signOut = async (): Promise<void> => {
  logger.info('Signing out user');
  
  try {
    await firebaseSignOut(auth);
    logger.info('User signed out successfully');
  } catch (error) {
    logger.error('Error signing out user:', error);
    throw error;
  }
};

/**
 * Get the current user data
 * @returns Current user data or null if not signed in
 */
export const getCurrentUser = async (): Promise<UserData | null> => {
  logger.info('Getting current user data');
  
  const user = auth.currentUser;
  
  if (!user) {
    logger.info('No user currently signed in');
    return null;
  }
  
  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDoc.exists()) {
      logger.error(`User document not found for current user: ${user.uid}`);
      return null;
    }
    
    logger.info(`Current user data retrieved: ${user.uid}`);
    return userDoc.data() as UserData;
  } catch (error) {
    logger.error('Error getting current user data:', error);
    throw error;
  }
};

/**
 * Setup auth state listener
 * @param callback Function to call when auth state changes
 * @returns Unsubscribe function
 */
export const setupAuthListener = (callback: (user: User | null) => void) => {
  logger.info('Setting up auth state listener');
  return onAuthStateChanged(auth, callback);
};

/**
 * Check if a user has admin role
 * @param uid User ID to check
 * @returns Whether the user is an admin
 */
export const isUserAdmin = async (uid: string): Promise<boolean> => {
  logger.info(`Checking if user is admin: ${uid}`);
  
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    
    if (!userDoc.exists()) {
      logger.error(`User document not found for UID: ${uid}`);
      return false;
    }
    
    const userData = userDoc.data() as UserData;
    const isAdmin = userData.role === 'admin';
    
    logger.info(`User ${uid} is ${isAdmin ? 'an admin' : 'not an admin'}`);
    return isAdmin;
  } catch (error) {
    logger.error('Error checking if user is admin:', error);
    return false;
  }
};