import localforage from 'localforage';
import { Mechanism } from './types';

const DB_KEY = 'mechviz.designs';

// Initialize localforage
localforage.config({
  name: 'MechViz',
  storeName: 'designs',
  description: 'Local storage for mechanism designs'
});

export async function loadAllDesigns(): Promise<Mechanism[]> {
  try {
    const designs = await localforage.getItem<Mechanism[]>(DB_KEY);
    return designs ?? [];
  } catch (error) {
    console.error('Failed to load designs:', error);
    return [];
  }
}

export async function saveAllDesigns(designs: Mechanism[]): Promise<void> {
  try {
    await localforage.setItem(DB_KEY, designs);
  } catch (error) {
    console.error('Failed to save designs:', error);
    throw error;
  }
}

export async function saveDesign(design: Mechanism): Promise<void> {
  try {
    const designs = await loadAllDesigns();
    const existingIndex = designs.findIndex(d => d.id === design.id);
    
    if (existingIndex >= 0) {
      designs[existingIndex] = design;
    } else {
      designs.push(design);
    }
    
    await saveAllDesigns(designs);
  } catch (error) {
    console.error('Failed to save design:', error);
    throw error;
  }
}

export async function deleteDesign(id: string): Promise<void> {
  try {
    const designs = await loadAllDesigns();
    const filteredDesigns = designs.filter(d => d.id !== id);
    await saveAllDesigns(filteredDesigns);
  } catch (error) {
    console.error('Failed to delete design:', error);
    throw error;
  }
}

export async function exportDesign(design: Mechanism): Promise<string> {
  return JSON.stringify(design, null, 2);
}

export function importDesign(jsonString: string): Mechanism {
  try {
    const design = JSON.parse(jsonString) as Mechanism;
    
    // Validate the design structure
    if (!design.id || !design.name || !Array.isArray(design.joints) || !Array.isArray(design.links)) {
      throw new Error('Invalid design format');
    }
    
    return design;
  } catch (error) {
    console.error('Failed to import design:', error);
    throw new Error('Invalid JSON format or design structure');
  }
}

export async function exportAllDesigns(): Promise<string> {
  const designs = await loadAllDesigns();
  return JSON.stringify(designs, null, 2);
}

export async function importAllDesigns(jsonString: string): Promise<void> {
  try {
    const designs = JSON.parse(jsonString) as Mechanism[];
    
    if (!Array.isArray(designs)) {
      throw new Error('Invalid format: expected array of designs');
    }
    
    // Validate each design
    designs.forEach((design, index) => {
      if (!design.id || !design.name || !Array.isArray(design.joints) || !Array.isArray(design.links)) {
        throw new Error(`Invalid design format at index ${index}`);
      }
    });
    
    await saveAllDesigns(designs);
  } catch (error) {
    console.error('Failed to import designs:', error);
    throw error;
  }
}