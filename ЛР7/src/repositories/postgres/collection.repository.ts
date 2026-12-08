import { Queryable } from "./db";
import { Collection } from "../../domain/models";
import { CollectionRepository } from "../ports";
const map = (r: any): Collection => ({ id:r.id, userId:r.user_id, name:r.name, description:r.description, createdAt:r.created_at });
export class PgCollectionRepository implements CollectionRepository {
  constructor(private db: Queryable) {}
  async create(x: {userId:string;name:string;description?:string|null}) {
    const r = await this.db.query("INSERT INTO collections(user_id,name,description) VALUES($1,$2,$3) RETURNING *",[x.userId,x.name,x.description ?? null]);
    return map(r.rows[0]);
  }
  async getById(id:string) { const r=await this.db.query("SELECT * FROM collections WHERE id=$1",[id]); return r.rows[0]?map(r.rows[0]):null; }
  async list(x:{limit:number;offset:number}) { const r=await this.db.query("SELECT * FROM collections ORDER BY created_at DESC,id ASC LIMIT $1 OFFSET $2",[x.limit,x.offset]); return r.rows.map(map); }
  async update(id:string,x:{name:string;description?:string|null}) { const r=await this.db.query("UPDATE collections SET name=$2,description=$3 WHERE id=$1 RETURNING *",[id,x.name,x.description ?? null]); return r.rows[0]?map(r.rows[0]):null; }
  async delete(id:string) { const r=await this.db.query("DELETE FROM collections WHERE id=$1",[id]); return (r.rowCount ?? 0)>0; }
}
