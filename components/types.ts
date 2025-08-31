/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// Represents an image stored either locally (as a data URL) or remotely.
export interface StoredImage {
  id: string; // Unique ID, e.g., for IndexedDB key
  url: string; // Data URL or remote URL
  width: number;
  height: number;
}

// Represents a product in the user's inventory.
export interface ProductAsset {
  id: string;
  kind: 'uploaded' | 'generated';
  name: string;
  category: string;
  preview: StoredImage; // Transparent PNG cutout
  versions: StoredImage[]; // For asset-level edits; versions[0] is the original
  meta?: { prompt?: string };
}

// Represents an instance of a product placed on the scene.
export interface PlacedProduct {
  instanceId: string;
  productId: string;
  // Position and transform relative to the scene image.
  placement: {
    xPercent: number; // 0-100
    yPercent: number; // 0-100
    scale: number; // e.g., 1.0
    rotation: number; // 0-360
  };
}

// Represents an item found via grounded search for the shopping list.
export interface ShoppingListItem {
  name: string;
  category: string;
  vendor: string;
  productUrl: string;
  price: number | null;
  currency: string;
  matchConfidence: number;
  sources?: Array<{
    title: string;
    uri: string;
  }>
}

// Represents a single, user-readable entry in the project's history log.
export interface HistoryLogEntry {
    id: string;
    message: string;
    timestamp: string;
    projectId: string; // ID linking to the project state in the history stack
}

// Represents context provided by the user for a more personalized experience.
export interface UserContext {
    name?: string;
    goals?: string;
}

// Represents a rich suggestion from the AI, including placement info.
export interface Suggestion {
    suggestion: string; // User-facing text, e.g., "Add a comfy armchair"
    prompt: string; // AI-facing prompt for generation, e.g., "A comfy beige armchair"
    category: string;
    placement: PlacedProduct['placement'];
}

// Represents the overall project state.
export interface Project {
  id:string;
  name: string;
  createdAt: string;
  updatedAt: string;
  initialScene: StoredImage;
  currentScene: StoredImage;
  products: ProductAsset[];
  placedProducts: PlacedProduct[];
  collections: Record<string, string[]>; // collection name -> productIds
  historyLog: HistoryLogEntry[];
  userContext: UserContext;
}

// Kept for legacy compatibility if needed, but new code should use ProductAsset.
export type Product = ProductAsset;