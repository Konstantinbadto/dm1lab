import { describe,it,expect,vi } from "vitest";
import { CollectionService } from "../../src/services/collection.service";
import { ItemService } from "../../src/services/item.service";

const collection={id:"c1",userId:"u1",name:"Books",description:null,createdAt:new Date()};
describe("CollectionService",()=>{
 it("trims a valid collection name",async()=>{const repo:any={create:vi.fn().mockResolvedValue(collection)};const s=new CollectionService(repo);await s.create({userId:"u1",name:" Books "});expect(repo.create).toHaveBeenCalledWith({userId:"u1",name:"Books",description:undefined});});
 it("rejects an empty name",async()=>{const s=new CollectionService({} as any);await expect(s.create({userId:"u1",name:" " })).rejects.toMatchObject({code:"INVALID_INPUT"});});
 it("returns not found when deleting a missing collection",async()=>{const s=new CollectionService({delete:vi.fn().mockResolvedValue(false)} as any);await expect(s.delete("x")).rejects.toMatchObject({code:"NOT_FOUND"});});
});
describe("ItemService",()=>{
 const base:any={id:"i1",collectionId:"c1",typeId:1,statusId:1,typeName:"BOOK",statusName:"IN_STOCK",title:"Dune",creator:null,description:null,createdAt:new Date(),updatedAt:new Date()};
 it("requires the parent collection to exist",async()=>{const repo:any={typeExists:vi.fn().mockResolvedValue(true),collectionExists:vi.fn().mockResolvedValue(false)};const s=new ItemService(repo);await expect(s.create({collectionId:"missing",typeId:1,status:"IN_STOCK",title:"Dune"})).rejects.toMatchObject({code:"NOT_FOUND"});});
 it("rejects a repeated status",async()=>{const repo:any={getById:vi.fn().mockResolvedValue(base)};const s=new ItemService(repo);await expect(s.changeStatus("i1","IN_STOCK")).rejects.toMatchObject({code:"CONFLICT"});});
 it("does not allow wanted items to be lent",async()=>{const repo:any={getById:vi.fn().mockResolvedValue({...base,statusName:"WANTED"})};const s=new ItemService(repo);await expect(s.changeStatus("i1","LENT_TO_FRIEND")).rejects.toMatchObject({code:"CONFLICT"});});
});
