// Transport-independent shapes used by the Service Layer.
// Adapt these aliases to the exact domain types exported by your Lab 6 repositories.
export interface Collection {
  id: string; userId: string; name: string; description: string | null; createdAt: Date;
}
export interface Item {
  id: string; collectionId: string; typeId: number; statusId: number;
  title: string; creator: string | null; description: string | null;
  createdAt: Date; updatedAt: Date;
}
export interface CreateCollectionInput { userId: string; name: string; description?: string | null; }
export interface UpdateCollectionInput { name: string; description?: string | null; }
export interface CreateItemInput {
  collectionId: string; typeId: number; statusId: number;
  title: string; creator?: string | null; description?: string | null;
}
