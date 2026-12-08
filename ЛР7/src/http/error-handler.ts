import { NextFunction, Request, Response } from "express";
import { AppError } from "../domain/errors";
export function errorHandler(err:unknown,_req:Request,res:Response,_next:NextFunction) {
  if(err instanceof AppError) {
    const status=err.code==="INVALID_INPUT"?400:err.code==="NOT_FOUND"?404:409;
    return res.status(status).json({error:{code:err.code,message:err.message}});
  }
  const pgCode=(err as any)?.code;
  if(pgCode==="23505") return res.status(409).json({error:{code:"CONFLICT",message:"Resource already exists"}});
  if(pgCode==="23503") return res.status(409).json({error:{code:"CONFLICT",message:"Related resource constraint failed"}});
  if(pgCode==="22P02"||pgCode==="23514"||pgCode==="23502"||pgCode==="22001") return res.status(400).json({error:{code:"INVALID_INPUT",message:"Invalid input"}});
  console.error(err); return res.status(500).json({error:{code:"INTERNAL_ERROR",message:"Internal server error"}});
}
