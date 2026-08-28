export class StorageService {
  static get<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error(`Error reading ${key} from localStorage`, e);
      return [];
    }
  }

  static save<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Error saving ${key} to localStorage`, e);
    }
  }

  static getById<T extends { id: string }>(key: string, id: string): T | undefined {
    const items = this.get<T>(key);
    return items.find((item) => item.id === id);
  }

  static insert<T extends { id: string }>(key: string, item: T): void {
    const items = this.get<T>(key);
    items.push(item);
    this.save(key, items);
  }

  static update<T extends { id: string }>(key: string, updatedItem: T): void {
    let items = this.get<T>(key);
    items = items.map((item) => (item.id === updatedItem.id ? updatedItem : item));
    this.save(key, items);
  }

  static remove(key: string, id: string): void {
    let items = this.get<{ id: string }>(key);
    items = items.filter((item) => item.id !== id);
    this.save(key, items);
  }
}
