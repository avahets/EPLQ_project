import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  getDocs,
  query,
  where,
  addDoc,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from './config';
import { EPLQCrypto, EncryptedLocation, POIMetadata } from '../crypto/encryption';
import { PrivacyPreservingTreeIndex } from '../crypto/tree-index';
import { getLogger } from '../utils/logger';

const logger = getLogger('POI Service');

// In-memory index for efficient querying
// In a production system, this would be replaced with a server-side index
const treeIndex = new PrivacyPreservingTreeIndex();

// System encryption key - in production this would be properly secured
const SYSTEM_KEY = 'EPLQ-SYSTEM-KEY-2023';

/**
 * Point of Interest data structure
 */
export interface POI {
  id?: string;
  name: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  encryptedData?: EncryptedLocation;
  createdAt: number;
  createdBy: string;
  isPublic: boolean;
  tags?: string[];
}

/**
 * Add a new POI
 * @param poi POI data
 * @returns POI ID
 */
export const addPOI = async (poi: POI): Promise<string> => {
  logger.info(`Adding new POI: ${poi.name}`);
  
  try {
    // Encrypt the location data
    const encryptedData = EPLQCrypto.encryptLocation(
      poi.latitude,
      poi.longitude,
      {
        name: poi.name,
        description: poi.description,
        category: poi.category,
        tags: poi.tags || []
      },
      SYSTEM_KEY
    );
    
    // Create POI document without sensitive location data
    const poiDoc = {
      name: poi.name,
      category: poi.category,
      encryptedData,
      createdAt: Date.now(),
      createdBy: poi.createdBy,
      isPublic: poi.isPublic
    };
    
    // Add to Firestore
    const docRef = await addDoc(collection(db, 'pois'), poiDoc);
    
    // Add to local index
    treeIndex.insert(encryptedData, docRef.id);
    
    logger.info(`POI added successfully with ID: ${docRef.id}`);
    
    return docRef.id;
  } catch (error) {
    logger.error('Error adding POI:', error);
    throw error;
  }
};

/**
 * Get a POI by ID
 * @param id POI ID
 * @returns POI data
 */
export const getPOI = async (id: string): Promise<POI | null> => {
  logger.info(`Getting POI with ID: ${id}`);
  
  try {
    const docRef = doc(db, 'pois', id);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      logger.warn(`POI with ID ${id} not found`);
      return null;
    }
    
    const data = docSnap.data();
    
    logger.info(`POI retrieved successfully: ${id}`);
    
    return {
      id,
      name: data.name,
      description: '', // Description is in encrypted data
      category: data.category,
      latitude: 0, // Latitude is encrypted
      longitude: 0, // Longitude is encrypted
      encryptedData: data.encryptedData as EncryptedLocation,
      createdAt: data.createdAt,
      createdBy: data.createdBy,
      isPublic: data.isPublic
    };
  } catch (error) {
    logger.error(`Error getting POI with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Search POIs by location
 * @param latitude Center latitude
 * @param longitude Center longitude
 * @param radius Search radius in km
 * @param privateKey Private key for decryption (optional)
 * @returns Matching POIs
 */
export const searchPOIs = async (
  latitude: number, 
  longitude: number, 
  radius: number,
  privateKey: string = SYSTEM_KEY
): Promise<POI[]> => {
  logger.info(`Searching POIs at (${latitude}, ${longitude}) with radius ${radius}km`);
  
  try {
    // Generate search token
    const searchToken = EPLQCrypto.generateSearchToken(
      latitude,
      longitude,
      radius,
      privateKey
    );
    
    // Search tree index for potential matches
    // This uses the privacy-preserving index structure
    const potentialMatches = treeIndex.search(searchToken);
    
    logger.info(`Found ${potentialMatches.length} potential matches in index`);
    
    // Filter matches to only those within the radius
    const matches = potentialMatches.filter(match => {
      const encryptedData = match.data as unknown as { encryptedData: EncryptedLocation };
      return EPLQCrypto.isWithinRadius(encryptedData.encryptedData, searchToken);
    });
    
    logger.info(`Filtered to ${matches.length} actual matches within radius`);
    
    // Get full POI data for each match
    const results: POI[] = [];
    
    for (const match of matches) {
      const poi = await getPOI(match.id);
      
      if (poi && poi.encryptedData) {
        // Decrypt metadata
        const metadata = EPLQCrypto.decryptMetadata(poi.encryptedData.metadata, privateKey);
        
        // Add decrypted metadata to result
        results.push({
          ...poi,
          name: metadata.name,
          description: metadata.description,
          category: metadata.category,
          tags: metadata.tags
        });
      }
    }
    
    logger.info(`Returning ${results.length} decrypted POIs`);
    
    return results;
  } catch (error) {
    logger.error('Error searching POIs:', error);
    throw error;
  }
};

/**
 * Delete a POI
 * @param id POI ID
 */
export const deletePOI = async (id: string): Promise<void> => {
  logger.info(`Deleting POI with ID: ${id}`);
  
  try {
    await deleteDoc(doc(db, 'pois', id));
    logger.info(`POI deleted successfully: ${id}`);
  } catch (error) {
    logger.error(`Error deleting POI with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Update a POI
 * @param id POI ID
 * @param updates Updates to apply
 */
export const updatePOI = async (id: string, updates: Partial<POI>): Promise<void> => {
  logger.info(`Updating POI with ID: ${id}`);
  
  try {
    // Get existing POI
    const existingPOI = await getPOI(id);
    
    if (!existingPOI) {
      logger.error(`POI with ID ${id} not found for update`);
      throw new Error(`POI with ID ${id} not found`);
    }
    
    const updatesWithoutSensitive: Record<string, unknown> = {};
    
    // Only allow updating certain fields
    if (updates.name) updatesWithoutSensitive.name = updates.name;
    if (updates.category) updatesWithoutSensitive.category = updates.category;
    if (updates.isPublic !== undefined) updatesWithoutSensitive.isPublic = updates.isPublic;
    
    // If location or description changed, need to re-encrypt
    if (updates.latitude !== undefined || updates.longitude !== undefined || updates.description !== undefined || updates.tags !== undefined) {
      const latitude = updates.latitude !== undefined ? updates.latitude : existingPOI.latitude;
      const longitude = updates.longitude !== undefined ? updates.longitude : existingPOI.longitude;
      
      // Re-encrypt with updated data
      const encryptedData = EPLQCrypto.encryptLocation(
        latitude,
        longitude,
        {
          name: updates.name || existingPOI.name,
          description: updates.description || existingPOI.description,
          category: updates.category || existingPOI.category,
          tags: updates.tags || existingPOI.tags || []
        },
        SYSTEM_KEY
      );
      
      updatesWithoutSensitive.encryptedData = encryptedData;
      
      // Update index
      treeIndex.insert(encryptedData, id);
    }
    
    await updateDoc(doc(db, 'pois', id), updatesWithoutSensitive);
    
    logger.info(`POI updated successfully: ${id}`);
  } catch (error) {
    logger.error(`Error updating POI with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Load all POIs into the tree index
 * Called on application startup
 */
export const loadAllPOIsIntoIndex = async (): Promise<void> => {
  logger.info('Loading all POIs into tree index');
  
  try {
    const snapshot = await getDocs(collection(db, 'pois'));
    
    let count = 0;
    snapshot.forEach((doc) => {
      const data = doc.data();
      treeIndex.insert(data.encryptedData as EncryptedLocation, doc.id);
      count++;
    });
    
    logger.info(`Loaded ${count} POIs into tree index`);
  } catch (error) {
    logger.error('Error loading POIs into index:', error);
    throw error;
  }
};

/**
 * Get all POIs (admin function)
 * @returns All POIs
 */
export const getAllPOIs = async (): Promise<POI[]> => {
  logger.info('Getting all POIs');
  
  try {
    const snapshot = await getDocs(collection(db, 'pois'));
    
    const pois: POI[] = [];
    
    snapshot.forEach((doc) => {
      const data = doc.data();
      
      pois.push({
        id: doc.id,
        name: data.name,
        description: '', // Description is in encrypted data
        category: data.category,
        latitude: 0, // Latitude is encrypted
        longitude: 0, // Longitude is encrypted
        encryptedData: data.encryptedData as EncryptedLocation,
        createdAt: data.createdAt,
        createdBy: data.createdBy,
        isPublic: data.isPublic
      });
    });
    
    logger.info(`Retrieved ${pois.length} POIs`);
    
    return pois;
  } catch (error) {
    logger.error('Error getting all POIs:', error);
    throw error;
  }
};