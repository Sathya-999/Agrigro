import { AnalysisResult, HistoryItem } from "../types";

const DB_KEY = 'agroscan_history_db_v1';
const MAX_ITEMS = 20; // Prevent storage quota errors by keeping last 20 items

export const Database = {
  /**
   * Saves a new analysis result to the local database.
   */
  save: (result: AnalysisResult, image: string): HistoryItem => {
    try {
      const history = Database.getAll();
      
      const newItem: HistoryItem = {
        ...result,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        thumbnail: image
      };

      // Add new item to the beginning
      const updatedHistory = [newItem, ...history].slice(0, MAX_ITEMS);
      
      localStorage.setItem(DB_KEY, JSON.stringify(updatedHistory));
      return newItem;
    } catch (error) {
      console.error("Database Save Error:", error);
      // Fallback for quota exceeded or disabled cookies
      return {
        ...result,
        id: 'temp',
        timestamp: Date.now(),
        thumbnail: image
      };
    }
  },

  /**
   * Retrieves all saved history items.
   */
  getAll: (): HistoryItem[] => {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (error) {
      console.error("Database Read Error:", error);
      return [];
    }
  },

  /**
   * Deletes a specific item by ID.
   */
  delete: (id: string): void => {
    try {
      const history = Database.getAll();
      const updated = history.filter(item => item.id !== id);
      localStorage.setItem(DB_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Database Delete Error:", error);
    }
  },

  /**
   * Clears the entire database.
   */
  clear: (): void => {
    localStorage.removeItem(DB_KEY);
  }
};