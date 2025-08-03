import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getLogger } from '../utils/logger';

const logger = getLogger('Firebase Config');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD9Ef5FY1j18YjQCdgxtHuQiC9J9eIhiPw",
  authDomain: "eplq-system.firebaseapp.com",
  projectId: "eplq-system",
  storageBucket: "eplq-system.appspot.com",
  messagingSenderId: "450721932282",
  appId: "1:450721932282:web:6e09774d9e551c3a02d5e6",
  measurementId: "G-MCFDLYW86P"
};

// Initialize Firebase
try {
  logger.info('Initializing Firebase');
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);
  
  logger.info('Firebase initialized successfully');
  
  export { auth, db, storage };
} catch (error) {
  logger.error('Error initializing Firebase:', error);
  throw error;
}