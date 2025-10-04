import { Request, Response, NextFunction } from "express";
import { AppError } from "@/utils/AppError";
import { knex } from "@/database/knex";
import z from "zod";

class OrdersController{
    async create(req: Request, res: Response, next: NextFunction){
        try {
            const bodySchema = z.object({
                table_session_id: z.number(),
                product_id: z.number(),
                quantity: z.number()
            })

            const {table_session_id, product_id, quantity} = bodySchema.parse(req.body)

            const session = await knex<TableSessionsRepository>("tables_sessions").where({id: table_session_id}).orderBy("opened_at", "desc").first()

            if(!session){
                throw new AppError("table session not found")
            }

            if(session.closed_at){
                throw new AppError("this session is closed")
            }

            const product = await knex<ProducRepository>("products").where({id: product_id}).first()

            if(!product){
                throw new AppError("product not found")
            }

            await knex<OrderRepository>("orders").insert({
                table_session_id,
                product_id,
                quantity,
                price: product.price
            })

            return res.status(201).json()

        } catch (error) {
            next(error)
        }
    }

    async index(req: Request, res: Response, next: NextFunction){
        try {
            const {table_session_id} = req.params

            const order = await knex("orders").select("orders.id", "orders.table_session_id", "products.name", "orders.quantity" ,knex.raw("orders.price / orders.quantity as unit_price"), "orders.price", "orders.created_at", "orders.updated_at").join("products", "products.id", "orders.product_id").where({ table_session_id } ).orderBy("orders.updated_at", "desc")

            return res.json({order})
        } catch (error) {
            next(error)
        }
    }

    async show(req: Request, res: Response, next: NextFunction){
        try {
            const {table_session_id} = req.params

            const order = await knex("orders").select(knex.raw("COALESCE(SUM(orders.price), 0) as total")).where({table_session_id}).first()

            return res.json(order)
        } catch (error) {
            next(error)
        }
    }
}

export {OrdersController}