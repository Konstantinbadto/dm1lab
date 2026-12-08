import { Router } from "express";
import { ItemService } from "../services/item.service";
import { itemResponse } from "../dto/item.dto";
export function itemRoutes(service:ItemService) {
  const r=Router();
  r.post("/",async(req,res,next)=>{try{const i=await service.create({collectionId:req.body.collection_id,typeId:Number(req.body.type_id),status:req.body.status,title:req.body.title,creator:req.body.creator,description:req.body.description});res.location(`/api/v1/items/${i.id}`).status(201).json(itemResponse(i));}catch(e){next(e);}});
  r.get("/:id",async(req,res,next)=>{try{res.json(itemResponse(await service.getById(req.params.id)));}catch(e){next(e);}});
  r.post("/:id/status",async(req,res,next)=>{try{res.json(itemResponse(await service.changeStatus(req.params.id,req.body.status)));}catch(e){next(e);}});
  return r;
}
