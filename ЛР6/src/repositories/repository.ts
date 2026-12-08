import type { User, CreateUserInput } from "../domain/user";
import type { Collection, CreateCollectionInput, UpdateCollectionInput } from "../domain/collection";
import type { Item, CreateItemInput } from "../domain/item";

export interface UserRepository {
  create(input: CreateUserInput): Promise<User>;
  getById(id: string): Promise<User>;
  getByEmail(email: string): Promise<User>;
  list(limit: number, offset: number): Promise<User[]>;
  delete(id: string): Promise<void>;
}
export interface CollectionRepository {
  create(input: CreateCollectionInput): Promise<Collection>;
  getById(id: string): Promise<Collection>;
  list(limit: number, offset: number): Promise<Collection[]>;
  update(input: UpdateCollectionInput): Promise<void>;
  delete(id: string): Promise<void>;
}
export interface ItemRepository {
  create(input: CreateItemInput): Promise<Item>;
  getById(id: string): Promise<Item>;
  list(limit: number, offset: number): Promise<Item[]>;
  delete(id: string): Promise<void>;
}
