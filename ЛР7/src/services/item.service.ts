import { Item, ItemStatus } from "../domain/models";
import { conflict, invalidInput, notFound } from "../domain/errors";
import { ItemRepository } from "../repositories/ports";
const statuses:ItemStatus[]=["IN_STOCK","LENT_TO_FRIEND","WANTED"];
export class ItemService {
  constructor(private repo:ItemRepository) {}
  async create(x:{collectionId:string;typeId:number;status:ItemStatus;title:string;creator?:string|null;description?:string|null}):Promise<Item> {
    if(!x.collectionId) throw invalidInput("collectionId is required");
    if(typeof x.title!=="string"||!x.title.trim()||x.title.trim().length>255) throw invalidInput("title must contain 1–255 characters");
    if(!Number.isInteger(x.typeId)||x.typeId<1||!await this.repo.typeExists(x.typeId)) throw invalidInput("Unknown item type");
    if(!statuses.includes(x.status)) throw invalidInput("Unknown item status");
    if(!await this.repo.collectionExists(x.collectionId)) throw notFound("Parent collection not found");
    const statusId=await this.repo.getStatusId(x.status); if(statusId===null) throw invalidInput("Item status is not configured");
    return this.repo.create({collectionId:x.collectionId,typeId:x.typeId,statusId,title:x.title.trim(),creator:x.creator,description:x.description});
  }
  async getById(id:string) { if(!id) throw invalidInput("id is required"); const item=await this.repo.getById(id); if(!item) throw notFound("Item not found"); return item; }
  async changeStatus(id:string,status:ItemStatus) {
    if(!id) throw invalidInput("id is required");
    if(!statuses.includes(status)) throw invalidInput("Unknown item status");
    const current=await this.repo.getById(id); if(!current) throw notFound("Item not found");
    if(current.statusName===status) throw conflict("Item already has this status");
    // A wanted item is not yet owned; it cannot be marked as lent to a friend.
    if(current.statusName==="WANTED" && status==="LENT_TO_FRIEND") throw conflict("A wanted item cannot be lent before it is acquired");
    const updated=await this.repo.changeStatus(id,status); if(!updated) throw notFound("Item not found"); return updated;
  }
}
