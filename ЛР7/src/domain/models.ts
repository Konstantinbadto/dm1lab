export interface Collection {
  id: string; userId: string; name: string; description: string | null; createdAt: Date;
}
export interface Item {
  id: string; collectionId: string; typeId: number; statusId: number;
  typeName: string; statusName: ItemStatus; title: string; creator: string | null;
  description: string | null; createdAt: Date; updatedAt: Date;
}
export type ItemStatus = "IN_STOCK" | "LENT_TO_FRIEND" | "WANTED";
export interface User {
  id: string; username: string; email: string; createdAt: Date;
}
