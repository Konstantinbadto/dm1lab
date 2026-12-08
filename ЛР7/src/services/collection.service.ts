import { Collection } from "../domain/models";
import { invalidInput, notFound } from "../domain/errors";
import { CollectionRepository } from "../repositories/ports";
export class CollectionService {
  constructor(private repo:CollectionRepository) {}
  async create(x:{userId:string;name:string;description?:string|null}):Promise<Collection> {
    this.validateName(x.name); if(!x.userId) throw invalidInput("userId is required");
    return this.repo.create({...x,name:x.name.trim()});
  }
  async getById(id:string) { this.validateId(id); const x=await this.repo.getById(id); if(!x) throw notFound("Collection not found"); return x; }
  async list(limit=20,offset=0) { this.validatePage(limit,offset); return this.repo.list({limit,offset}); }
  async update(id:string,x:{name:string;description?:string|null}) { this.validateId(id); this.validateName(x.name); const c=await this.repo.update(id,{...x,name:x.name.trim()}); if(!c) throw notFound("Collection not found"); return c; }
  async delete(id:string) { this.validateId(id); if(!await this.repo.delete(id)) throw notFound("Collection not found"); }
  private validateName(n:string) { if(typeof n!=="string"||!n.trim()||n.trim().length>100) throw invalidInput("Collection name must contain 1–100 characters"); }
  private validateId(id:string) { if(typeof id!=="string"||!id.trim()) throw invalidInput("id is required"); }
  private validatePage(l:number,o:number) { if(!Number.isInteger(l)||l<1||l>100||!Number.isInteger(o)||o<0) throw invalidInput("limit must be 1–100 and offset must be non-negative integers"); }
}
