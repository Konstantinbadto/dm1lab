"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_1 = require("crypto");
const app_1 = require("./app");
const collections = [];
const items = [];
// Временные сервисы для проверки API и валидации в ЛР8.
// Данные хранятся в памяти и пропадают при перезапуске сервера.
const collectionService = {
    async create(data) {
        const collection = {
            id: (0, crypto_1.randomUUID)(),
            ...data,
            createdAt: new Date().toISOString()
        };
        collections.push(collection);
        return collection;
    },
    async list() {
        return collections;
    },
    async getById(id) {
        return collections.find(c => c.id === id) ?? null;
    },
    async update(id, data) {
        const index = collections.findIndex(c => c.id === id);
        if (index === -1)
            return null;
        collections[index] = { ...collections[index], ...data };
        return collections[index];
    },
    async delete(id) {
        const index = collections.findIndex(c => c.id === id);
        if (index !== -1)
            collections.splice(index, 1);
    }
};
const itemService = {
    async create(data) {
        const item = {
            id: (0, crypto_1.randomUUID)(),
            ...data,
            createdAt: new Date().toISOString()
        };
        items.push(item);
        return item;
    },
    async list() {
        return items;
    },
    async getById(id) {
        return items.find(i => i.id === id) ?? null;
    },
    async changeStatus(id, status) {
        const item = items.find(i => i.id === id);
        if (!item)
            return null;
        item.status = status;
        return item;
    }
};
const app = (0, app_1.createApp)({
    collectionService,
    itemService
});
const PORT = Number(process.env.PORT) || 8080;
app.listen(PORT, () => {
    console.log(`Collection Tracker running on port ${PORT}`);
});
