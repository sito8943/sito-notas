import { GUEST_DATA_STORAGE_KEY } from "./constants";
import type { GuestData, GuestStorage } from "./types";
import { parseGuestData } from "./utils";

/**
 * Reads and writes the guest-mode notes and tags in browser storage
 */
export class GuestStore {
  private readonly storage: GuestStorage;

  constructor(storage: GuestStorage) {
    this.storage = storage;
  }

  read(): GuestData {
    try {
      return parseGuestData(this.storage.getItem(GUEST_DATA_STORAGE_KEY));
    } catch {
      return parseGuestData(null);
    }
  }

  /**
   * Applies a change and saves the result
   * @param change - returns the next data and a value to hand back
   * @returns the value from `change`
   * @throws when the browser refuses to save (storage full or blocked)
   */
  update<T>(change: (data: GuestData) => { data: GuestData; result: T }): T {
    const { data, result } = change(this.read());
    this.storage.setItem(GUEST_DATA_STORAGE_KEY, JSON.stringify(data));
    return result;
  }

  /** Removes every guest note and tag from the browser */
  clear(): void {
    this.storage.removeItem(GUEST_DATA_STORAGE_KEY);
  }
}
