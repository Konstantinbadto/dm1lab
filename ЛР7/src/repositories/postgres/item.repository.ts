import { Queryable } from "./db";
import { Item, ItemStatus } from "../../domain/models";
import { ItemRepository } from "../ports";
const map=(r:any):Item=>({id:r.id,collectionId:r.collection_id,typeId:r.type_id,statusId:r.status_id,typeName:r.type_name,statusName:r.status_name,title:r.title,creator:r.creator,description:r.description,createdAt:r.created_at,updatedAt:r.updated_at});
const SELECT = `SELECT i.*, t.name AS type_name, s.name AS status_name FROM items i JOIN item_types t ON t.id=i.type_id JOIN item_statuses s ON s.id=i.status_id`;
export class PgItemRepository implements ItemRepository {
  constructor(private db:Queryable) {}
  async create(x:{collectionId:string;typeId:number;statusId:number;title:string;creator?:string|null;description?:string|null}) {
    const r=await this.db.query(`INSERT INTO items(collection_id,type_id,status_id,title,creator,description) VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,[x.collectionId,x.typeId,x.statusId,x.title,x.creator??null,x.description??null]);
    const item=await this.getById(r.rows[0].id); if(!item) throw new Error("Inserted item could not be loaded"); return item;
  }
  async getById(id:string) { const r=await this.db.query(`${SELECT} WHERE i.id=$1`,[id]); return r.rows[0]?map(r.rows[0]):null; }
  async changeStatus(id:string,status:ItemStatus) {
    const s=await this.getStatusId(status); if(s===null) return null;
    const r=await this.db.query("UPDATE items SET status_id=$2,updated_at=NOW() WHERE id=$1 RETURNING id",[id,s]);
    return r.rows[0]?this.getById(id):null;
  }
  async getStatusId(status:ItemStatus) { const r=await this.db.query("SELECT id FROM item_statuses WHERE name=$1",[status]); return r.rows[0]?Number(r.rows[0].id):null; }
  async collectionExists(id:string) { const r=await this.db.query("SELECT 1 FROM collections WHERE id=$1",[id]); return r.rows.length>0; }
  async typeExists(id:number) { const r=await this.db.query("SELECT 1 FROM item_types WHERE id=$1",[id]); return r.rows.length>0; }
}
