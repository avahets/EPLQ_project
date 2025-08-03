import { getLogger } from '../utils/logger';
import { EncryptedLocation } from './encryption';

const logger = getLogger('TreeIndex');

// Type definitions for better type safety
interface TreeNodeItem {
  id: string;
  data: Record<string, unknown>;
}

interface SearchArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TreeStats {
  nodes: number;
  depth: number;
  items: number;
}

/**
 * Privacy-Preserving Tree Index Structure for EPLQ
 * Implements a quad-tree like structure for efficiently indexing encrypted spatial data
 */
export class PrivacyPreservingTreeIndex {
  private root: TreeNode | null = null;
  private maxDepth: number = 8;
  private maxElementsPerNode: number = 10;
  
  constructor() {
    logger.info('Initializing privacy-preserving tree index');
    // Initialize empty tree
    this.root = new TreeNode(0, 0, 180, 90, 0);
  }
  
  /**
   * Insert encrypted location data into the tree index
   * @param encryptedData - The encrypted location data
   * @param id - Unique identifier for the location data
   */
  insert(encryptedData: EncryptedLocation, id: string): void {
    logger.info(`Inserting data with ID: ${id} into tree index`);
    
    try {
      if (!this.root) {
        this.root = new TreeNode(0, 0, 180, 90, 0);
      }
      
      // Use obscured coordinates for indexing (not the actual encrypted coordinates)
      // This adds a layer of indirection for privacy protection
      const obscuredCoords = this.deriveObscuredCoordinates(encryptedData.vector);
      this.root.insert(obscuredCoords[0], obscuredCoords[1], id, encryptedData, this.maxDepth, this.maxElementsPerNode);
      
      logger.info('Data inserted successfully into tree index');
    } catch (error) {
      logger.error('Error inserting data into tree index:', error);
      throw error;
    }
  }
  
  /**
   * Search for locations within an approximate area
   * Returns a superset of matching results for privacy reasons (avoiding precision leakage)
   * @param searchToken - The search token containing encrypted search parameters
   * @returns Array of potential matches (to be further filtered client-side)
   */
  search(searchToken: Record<string, unknown>): TreeNodeItem[] {
    logger.info('Searching tree index');
    
    try {
      if (!this.root) {
        return [];
      }
      
      // Create search area with intentional imprecision for privacy
      const searchArea = this.derivePrivacyEnhancedSearchArea(searchToken);
      const results = this.root.search(searchArea.x, searchArea.y, searchArea.width, searchArea.height);
      
      logger.info(`Found ${results.length} potential matches in tree index`);
      
      return results;
    } catch (error) {
      logger.error('Error searching tree index:', error);
      throw error;
    }
  }
  
  /**
   * Gets tree statistics for monitoring/debugging
   */
  getStats(): TreeStats {
    if (!this.root) {
      return { nodes: 0, depth: 0, items: 0 };
    }
    
    const stats: TreeStats = { nodes: 0, depth: 0, items: 0 };
    this.collectStats(this.root, stats, 0);
    
    return stats;
  }
  
  /**
   * Derive obscured coordinates for indexing
   * This adds a privacy layer by using derived values rather than actual encrypted coordinates
   */
  private deriveObscuredCoordinates(encryptedVector: number[]): [number, number] {
    // Use modulo to map the encrypted coordinates to a usable range
    // while maintaining relative positions (approximately)
    const x = Math.abs(encryptedVector[0] % 180);
    const y = Math.abs(encryptedVector[1] % 90);
    
    return [x, y];
  }
  
  /**
   * Create a privacy-enhanced search area
   * Intentionally returns a slightly larger area than necessary to prevent leaking precise search parameters
   */
  private derivePrivacyEnhancedSearchArea(searchToken: Record<string, unknown>): SearchArea {
    // Create a search rectangle that covers the circular area
    // and add some padding for privacy enhancement
    
    // Extract search center (obfuscated)
    const center = searchToken.center as number[] || [0, 0];
    const centerX = Math.abs(center[0] % 180);
    const centerY = Math.abs(center[1] % 90);
    
    // Estimate radius (with intentional imprecision)
    const radiusSquared = searchToken.radiusSquared as number || 0;
    const radiusEstimate = Math.sqrt(radiusSquared % 10000) + 5;
    
    // Create search rectangle with privacy padding
    return {
      x: Math.max(0, centerX - radiusEstimate * 1.2),
      y: Math.max(0, centerY - radiusEstimate * 1.2),
      width: radiusEstimate * 2.4,
      height: radiusEstimate * 2.4
    };
  }
  
  /**
   * Recursively collect tree statistics
   */
  private collectStats(node: TreeNode, stats: TreeStats, depth: number): void {
    stats.nodes++;
    stats.depth = Math.max(stats.depth, depth);
    stats.items += node.items.length;
    
    for (const child of node.children) {
      if (child) {
        this.collectStats(child, stats, depth + 1);
      }
    }
  }
}

/**
 * Tree node for the privacy-preserving spatial index
 */
class TreeNode {
  public children: (TreeNode | null)[] = [null, null, null, null];
  public items: TreeNodeItem[] = [];
  
  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
    public depth: number
  ) {}
  
  /**
   * Insert an item into the tree
   */
  insert(x: number, y: number, id: string, data: Record<string, unknown>, maxDepth: number, maxElementsPerNode: number): void {
    // Check if point is within this node
    if (!this.contains(x, y)) {
      return;
    }
    
    // If we've reached max depth or have space, store in this node
    if (this.depth >= maxDepth || this.items.length < maxElementsPerNode) {
      this.items.push({ id, data });
      return;
    }
    
    // Otherwise, subdivide if necessary and insert into appropriate child
    this.subdivide();
    
    for (const child of this.children) {
      if (child && child.contains(x, y)) {
        child.insert(x, y, id, data, maxDepth, maxElementsPerNode);
        return;
      }
    }
    
    // Fallback: store in this node if children don't contain the point
    this.items.push({ id, data });
  }
  
  /**
   * Search for items within the specified rectangle
   */
  search(x: number, y: number, width: number, height: number): TreeNodeItem[] {
    const results: TreeNodeItem[] = [];
    
    // Check if search area intersects this node
    if (!this.intersects(x, y, width, height)) {
      return results;
    }
    
    // Add items from this node
    results.push(...this.items);
    
    // Search children if they exist
    for (const child of this.children) {
      if (child) {
        results.push(...child.search(x, y, width, height));
      }
    }
    
    return results;
  }
  
  /**
   * Subdivide this node into four children
   */
  private subdivide(): void {
    // Only subdivide if we don't have children yet
    if (this.children[0]) {
      return;
    }
    
    const halfWidth = this.width / 2;
    const halfHeight = this.height / 2;
    const nextDepth = this.depth + 1;
    
    // Create four quadrants
    this.children[0] = new TreeNode(this.x, this.y, halfWidth, halfHeight, nextDepth);
    this.children[1] = new TreeNode(this.x + halfWidth, this.y, halfWidth, halfHeight, nextDepth);
    this.children[2] = new TreeNode(this.x, this.y + halfHeight, halfWidth, halfHeight, nextDepth);
    this.children[3] = new TreeNode(this.x + halfWidth, this.y + halfHeight, halfWidth, halfHeight, nextDepth);
  }
  
  /**
   * Check if a point is contained within this node
   */
  private contains(x: number, y: number): boolean {
    return (
      x >= this.x && 
      x < this.x + this.width && 
      y >= this.y && 
      y < this.y + this.height
    );
  }
  
  /**
   * Check if this node intersects with a rectangle
   */
  private intersects(x: number, y: number, width: number, height: number): boolean {
    return !(
      x > this.x + this.width ||
      x + width < this.x ||
      y > this.y + this.height ||
      y + height < this.y
    );
  }
}