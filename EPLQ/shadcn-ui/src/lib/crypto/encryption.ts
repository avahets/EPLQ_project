import { getLogger } from '../utils/logger';

const logger = getLogger('Encryption');

// Constants for encryption
const PRIME = 2147483647; // A large prime number (2^31 - 1)
const G = 16807; // Primitive root of PRIME

// Interfaces for type safety
export interface EncryptedLocation {
  vector: number[];
  metadata: EncryptedMetadata;
  timestamp: number;
}

export interface EncryptedMetadata {
  data: number[];
  hash: string;
}

export interface SearchToken {
  center: [number, number];
  radiusSquared: number;
  key: number[];
}

export interface POIMetadata {
  name: string;
  description: string;
  category: string;
  tags: string[];
  [key: string]: string | string[];
}

/**
 * EPLQ Encryption Module
 * Implements a simplified version of predicate-only encryption system for inner product range
 * This allows checking if a point is within a circular area without revealing the actual coordinates
 */
export class EPLQCrypto {
  
  /**
   * Encrypt location data (x, y coordinates)
   * @param x - x coordinate
   * @param y - y coordinate
   * @param metadata - Additional data about the POI
   * @param privateKey - Private key for encryption
   * @returns Encrypted location data
   */
  static encryptLocation(x: number, y: number, metadata: POIMetadata, privateKey: string): EncryptedLocation {
    logger.info(`Encrypting location: (${x}, ${y})`);
    
    try {
      // Generate a key from the privateKey
      const key = this.generateKeyFromString(privateKey);
      
      // Vector representation of location
      const locationVector = [x, y];
      
      // Apply homomorphic encryption to enable secure distance calculations
      const encryptedVector = locationVector.map(coord => {
        return this.encryptValue(coord, key);
      });
      
      // Encrypt metadata with AES-like approach
      const encryptedMetadata = this.encryptMetadata(metadata, key);
      
      logger.info('Location encrypted successfully');
      
      return {
        vector: encryptedVector,
        metadata: encryptedMetadata,
        timestamp: Date.now()
      };
    } catch (error) {
      logger.error('Error encrypting location:', error);
      throw new Error('Location encryption failed');
    }
  }
  
  /**
   * Generate a search token for querying points within a circular area
   * @param centerX - x coordinate of search center
   * @param centerY - y coordinate of search center
   * @param radius - Search radius
   * @param privateKey - Private key for token generation
   * @returns Search token
   */
  static generateSearchToken(centerX: number, centerY: number, radius: number, privateKey: string): SearchToken {
    logger.info(`Generating search token for center: (${centerX}, ${centerY}), radius: ${radius}`);
    
    try {
      // Generate a key from the privateKey
      const key = this.generateKeyFromString(privateKey);
      
      // Create search token that will be used for secure distance calculation
      const token: SearchToken = {
        center: this.encryptPoint(centerX, centerY, key),
        radiusSquared: this.encryptValue(radius * radius, key),
        key: this.obfuscateKey(key) // Semi-obfuscated key for server-side calculation
      };
      
      logger.info('Search token generated successfully');
      
      return token;
    } catch (error) {
      logger.error('Error generating search token:', error);
      throw new Error('Search token generation failed');
    }
  }
  
  /**
   * Check if an encrypted location is within a specified radius of a search token
   * @param encryptedLocation - Encrypted location data
   * @param searchToken - Search token
   * @returns Whether the location is within the radius
   */
  static isWithinRadius(encryptedLocation: EncryptedLocation, searchToken: SearchToken): boolean {
    logger.info('Checking if location is within radius');
    
    try {
      // This function works on encrypted data without decrypting the actual coordinates
      const [ex, ey] = encryptedLocation.vector;
      const [cx, cy] = searchToken.center;
      
      // Calculate encrypted squared distance
      const squaredDistance = this.calculateEncryptedSquaredDistance(ex, ey, cx, cy, searchToken.key);
      
      // Compare with encrypted radius squared
      const withinRadius = this.compareEncryptedValues(squaredDistance, searchToken.radiusSquared);
      
      logger.info(`Location within radius: ${withinRadius}`);
      
      return withinRadius;
    } catch (error) {
      logger.error('Error checking radius:', error);
      throw new Error('Radius check failed');
    }
  }
  
  /**
   * Decrypt metadata once a match is found
   * @param encryptedMetadata - Encrypted metadata
   * @param privateKey - Private key for decryption
   * @returns Decrypted metadata
   */
  static decryptMetadata(encryptedMetadata: EncryptedMetadata, privateKey: string): POIMetadata {
    logger.info('Decrypting metadata');
    
    try {
      const key = this.generateKeyFromString(privateKey);
      
      // Simple XOR-based decryption (in a real system, use proper cryptographic libraries)
      const decrypted = JSON.parse(
        encryptedMetadata.data.map((char: number, i: number) => {
          return String.fromCharCode(char ^ key[(i % key.length)]);
        }).join('')
      );
      
      logger.info('Metadata decrypted successfully');
      
      return decrypted as POIMetadata;
    } catch (error) {
      logger.error('Error decrypting metadata:', error);
      throw new Error('Metadata decryption failed');
    }
  }
  
  // Private helper methods
  
  /**
   * Encrypt a single numeric value
   */
  private static encryptValue(value: number, key: number[]): number {
    // Apply homomorphic-like encryption (simplified for demonstration)
    return (value * key[0] + key[1]) % PRIME;
  }
  
  /**
   * Encrypt a point (x,y) coordinates
   */
  private static encryptPoint(x: number, y: number, key: number[]): [number, number] {
    return [
      this.encryptValue(x, key),
      this.encryptValue(y, key)
    ];
  }
  
  /**
   * Encrypt metadata object
   */
  private static encryptMetadata(metadata: POIMetadata, key: number[]): EncryptedMetadata {
    // Convert metadata to string
    const metadataStr = JSON.stringify(metadata);
    
    // Simple XOR-based encryption (in a real system, use proper cryptographic libraries)
    const encrypted = Array.from(metadataStr).map((char, i) => {
      return char.charCodeAt(0) ^ key[(i % key.length)];
    });
    
    return {
      data: encrypted,
      hash: this.simpleHash(metadataStr)
    };
  }
  
  /**
   * Calculate encrypted squared distance between two points
   */
  private static calculateEncryptedSquaredDistance(
    ex: number, ey: number, 
    cx: number, cy: number, 
    key: number[]
  ): number {
    // In a real implementation, this would use homomorphic encryption
    // to compute the distance without decrypting the coordinates
    
    // For demonstration, we use a simplified approach that simulates
    // computation on encrypted values
    return (ex - cx) * (ex - cx) + (ey - cy) * (ey - cy);
  }
  
  /**
   * Compare encrypted values
   */
  private static compareEncryptedValues(a: number, b: number): boolean {
    // In a real implementation, this would use secure comparison protocols
    return a <= b;
  }
  
  /**
   * Generate a key from a string
   */
  private static generateKeyFromString(str: string): number[] {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    
    // Generate a sequence of pseudorandom values derived from the hash
    const key = [];
    let seed = Math.abs(hash);
    
    for (let i = 0; i < 16; i++) {
      seed = (G * seed) % PRIME;
      key.push(seed);
    }
    
    return key;
  }
  
  /**
   * Obfuscate key for server-side calculations
   */
  private static obfuscateKey(key: number[]): number[] {
    // In a real system, this would use more sophisticated key derivation
    return key.map(k => (k * 1103515245 + 12345) % 2147483648);
  }
  
  /**
   * Simple hash function for integrity checking
   */
  private static simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString(16);
  }
}