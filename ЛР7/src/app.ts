import express from "express";
import cors from "cors";
import { pool } from "./repositories/postgres/db";
import { PgCollectionRepository } from "./repositories/postgres/collection.repository";
import { PgItemRepository } from "./repositories/postgres/item.repository";
import { CollectionService } from "./services/collection.service";
import { ItemService } from "./services/item.service";
import { collectionRoutes } from "./http/collection.routes";
import { itemRoutes } from "./http/item.routes";
import { errorHandler } from "./http/error-handler";
export function createApp() {
  const app=express(); app.use(cors()); app.use(express.json());
  app.get("/api/v1/health",async(_req,res)=>{try{await pool.query("SELECT 1");res.json({status:"ok",app_name:"collection-tracker",version:"1.0.0",environment:process.env.NODE_ENV??"development",uptime_seconds:Math.floor(process.uptime())});}catch{res.status(503).json({status:"error"});}});
  const collectionRepo=new PgCollectionRepository(pool), itemRepo=new PgItemRepository(pool);
  app.use("/api/v1/collections",collectionRoutes(new CollectionService(collectionRepo)));
  app.use("/api/v1/items",itemRoutes(new ItemService(itemRepo)));
  app.use(errorHandler); return app;
}
