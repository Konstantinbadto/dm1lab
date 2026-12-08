import { Collection } from "../domain/models";
export const collectionResponse=(c:Collection)=>({id:c.id,user_id:c.userId,name:c.name,description:c.description,created_at:c.createdAt});
