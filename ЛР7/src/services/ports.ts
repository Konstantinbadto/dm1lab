import type { Collection, CreateCollectionInput, UpdateCollectionInput } from "../repositories-types";
import type { Item, CreateItemInput } from "../repositories-types";

export interface CollectionRepositoryPort {
  create(input: CreateCollectionInput): Promise<Collection>;
  getById(id: string): Promise<Collection | null>;
  list(limit: number, offset: number, userId?: string): Promise<Collection[]>;
  update(id: string, input: UpdateCollectionInput): Promise<Collection | null>;
  delete(id: string): Promise<boolean>;
}
export interface ItemRepositoryPort {
  create(input: CreateItemInput): Promise<Item>;
  getById(id: string): Promise<Item | null>;
  list(limit: number, offset: number, collectionId?: string): Promise<Item[]>;
  updateStatus(id: string, statusId: number): Promise<Item | null>;
}
export interface ItemTypeStatusPort {
  itemTypeExists(typeId: number): Promise<boolean>;
  itemStatusExists(statusId: number): Promise<boolean>;
}
export interface Clock { now(): Date; }
