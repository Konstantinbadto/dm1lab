import { Router } from "express";
import { CollectionService } from "../services/collection.service";
import { collectionResponse } from "../dto/collection.dto";
export function collectionRoutes(service:CollectionService) {
  const r=Router();
  r.post("/",async(req,res,next)=>{try{const c=await service.create({userId:req.body.user_id,name:req.body.name,description:req.body.description}); res.location(`/api/v1/collections/${c.id}`).status(201).json(collectionResponse(c));}catch(e){next(e);}});
  r.get("/",async(req,res,next)=>{try{const limit=Number(req.query.limit??20),offset=Number(req.query.offset??0); res.json((await service.list(limit,offset)).map(collectionResponse));}catch(e){next(e);}});
  r.get("/:id",async(req,res,next)=>{try{res.json(collectionResponse(await service.getById(req.params.id)));}catch(e){next(e);}});
  r.put("/:id",async(req,res,next)=>{try{res.json(collectionResponse(await service.update(req.params.id,{name:req.body.name,description:req.body.description})));}catch(e){next(e);}});
  r.delete("/:id",async(req,res,next)=>{try{await service.delete(req.params.id);res.status(204).send();}catch(e){next(e);}});
  return r;
}
