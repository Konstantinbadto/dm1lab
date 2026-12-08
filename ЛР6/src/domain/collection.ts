export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  createdAt: Date;
}
export type CreateCollectionInput = Pick<Collection, "userId" | "name" | "description">;
export type UpdateCollectionInput = Pick<Collection, "id" | "name" | "description">;
