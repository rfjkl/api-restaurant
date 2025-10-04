import { Request, Response, NextFunction } from "express";
import { knex } from "@/database/knex";
import z from "zod";
import { AppError } from "@/utils/AppError";

class TableSessionsController{
    async create(req: Request, res: Response, next: NextFunction){
        try {
            
            const bodySchema = z.object({
                table_id: z.number()
            })

            const {table_id} = bodySchema.parse(req.body)

            const session = await knex<TableSessionsRepository>("tables_sessions").select().where({table_id}).orderBy("opened_at", "desc").first()

            if(session && !session.closed_at){
                throw new AppError("This table is opened")
            }

            await knex<TableSessionsRepository>("tables_sessions").insert({
                table_id,
                opened_at: knex.fn.now()
            })

            return res.status(201).json()
        } catch (error) {
            next(error)
        }
    }

    async index(req: Request, res: Response, next: NextFunction){
        try {
            
            const tableSessions = await knex<TableSessionsRepository>("tables_sessions").select().orderBy("closed_at", "asc")

            return res.json(tableSessions)
        } catch (error) {
            next(error)
        }
    }

    async update(req: Request, res: Response, next: NextFunction){
        try {
            const id = z.string().transform((value) => Number(value)).refine((value) => !isNaN(value), {message: "id must be a number"}).parse(req.params.id)
            
            const session = await knex<TableSessionsRepository>("tables_sessions").select().where({id}).orderBy("opened_at","desc").first()

            if(!session){
                throw new AppError("table session not found")
            }

            if(session.closed_at){
                throw new AppError("this table session is already closed")
            }

            await knex<TableSessionsRepository>("tables_sessions").update({closed_at: knex.fn.now()}).where(session)

            return res.json()
        } catch (error) {
            next(error)
        }
    }
}

export {TableSessionsController}