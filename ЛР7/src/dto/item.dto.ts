import { Item } from "../domain/models";
export const itemResponse=(i:Item)=>({id:i.id,collection_id:i.collectionId,type_id:i.typeId,type:i.typeName,status_id:i.statusId,status:i.statusName,title:i.title,creator:i.creator,description:i.description,created_at:i.createdAt,updated_at:i.updatedAt});
