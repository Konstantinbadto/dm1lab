import { randomUUID } from "crypto";
import { createApp } from "./app";

const collections: any[] = [];
const items: any[] = [];

// Временные сервисы для проверки API и валидации в ЛР8.
// Данные хранятся в памяти и пропадают при перезапуске сервера.

const collectionService = {
  async create(data: any) {
    const collection = {
      id: randomUUID(),
      ...data,
      createdAt: new Date().toISOString()
    };
    collections.push(collection);
    return collection;
  },

  async list() {
    return collections;
  },

  async getById(id: string) {
    return collections.find(c => c.id === id) ?? null;
  },

  async update(id: string, data: any) {
    const index = collections.findIndex(c => c.id === id);
    if (index === -1) return null;

    collections[index] = { ...collections[index], ...data };
    return collections[index];
  },

  async delete(id: string) {
    const index = collections.findIndex(c => c.id === id);
    if (index !== -1) collections.splice(index, 1);
  }
};

const itemService = {
  async create(data: any) {
    const item = {
      id: randomUUID(),
      ...data,
      createdAt: new Date().toISOString()
    };
    items.push(item);
    return item;
  },

  async list() {
    return items;
  },

  async getById(id: string) {
    return items.find(i => i.id === id) ?? null;
  },

  async changeStatus(id: string, status: string) {
    const item = items.find(i => i.id === id);
    if (!item) return null;

    item.status = status;
    return item;
  }
};

const app = createApp({
  collectionService,
  itemService
});

const PORT = Number(process.env.PORT) || 8080;

app.listen(PORT, () => {
  console.log(`Collection Tracker running on port ${PORT}`);
});
