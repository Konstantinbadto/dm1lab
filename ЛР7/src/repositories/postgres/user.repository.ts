import { Queryable } from "./db";
import { User } from "../../domain/models";
import { UserRepository } from "../ports";
const map=(r:any):User=>({id:r.id,username:r.username,email:r.email,createdAt:r.created_at});
export class PgUserRepository implements UserRepository {
  constructor(private db:Queryable) {}
  async create(x:{username:string;email:string;passwordHash:string}) { const r=await this.db.query("INSERT INTO users(username,email,password_hash) VALUES($1,$2,$3) RETURNING id,username,email,created_at",[x.username,x.email,x.passwordHash]); return map(r.rows[0]); }
  async getById(id:string) { const r=await this.db.query("SELECT id,username,email,created_at FROM users WHERE id=$1",[id]); return r.rows[0]?map(r.rows[0]):null; }
  async getByEmail(email:string) { const r=await this.db.query("SELECT id,username,email,created_at FROM users WHERE email=$1",[email]); return r.rows[0]?map(r.rows[0]):null; }
  async list(x:{limit:number;offset:number}) { const r=await this.db.query("SELECT id,username,email,created_at FROM users ORDER BY created_at DESC,id ASC LIMIT $1 OFFSET $2",[x.limit,x.offset]); return r.rows.map(map); }
  async delete(id:string) { const r=await this.db.query("DELETE FROM users WHERE id=$1",[id]); return (r.rowCount??0)>0; }
}
