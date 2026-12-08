export interface Item {
  id: string;
  collectionId: string;
  typeId: number;
  statusId: number;
  title: string;
  creator: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export type CreateItemInput = Pick<Item,
  "collectionId" | "typeId" | "statusId" | "title" | "creator" | "description">;
