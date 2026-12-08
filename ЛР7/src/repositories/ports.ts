import { Collection, Item, ItemStatus, User } from "../domain/models";

export interface CollectionRepository {
  create(input: { userId: string; name: string; description?: string | null }): Promise<Collection>;
  getById(id: string): Promise<Collection | null>;
  list(input: { limit: number; offset: number }): Promise<Collection[]>;
  update(id: string, input: { name: string; description?: string | null }): Promise<Collection | null>;
  delete(id: string): Promise<boolean>;
}
export interface ItemRepository {
  create(input: { collectionId: string; typeId: number; statusId: number; title: string; creator?: string | null; description?: string | null }): Promise<Item>;
  getById(id: string): Promise<Item | null>;
  changeStatus(id: string, status: ItemStatus): Promise<Item | null>;
  getStatusId(status: ItemStatus): Promise<number | null>;
  collectionExists(id: string): Promise<boolean>;
  typeExists(id: number): Promise<boolean>;
}
export interface UserRepository {
  create(input: { username: string; email: string; passwordHash: string }): Promise<User>;
  getById(id: string): Promise<User | null>;
  getByEmail(email: string): Promise<User | null>;
  list(input: { limit: number; offset: number }): Promise<User[]>;
  delete(id: string): Promise<boolean>;
}
