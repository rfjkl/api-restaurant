import { NextFunction, Request, Response } from "express";
import { knex } from "@/database/knex";

import z from "zod";
import { AppError } from "@/utils/AppError";

class ProductController{
    async index(req: Request, res: Response, next: NextFunction) {
        try {

            const {name} = req.query
            const products = await knex<ProducRepository>("products").select().whereLike("name", `%${name ?? ""}%`).orderBy("name")
    

            return res.json(products)
        } catch (error) {
            next(error)
        }
    }

    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const bodySchema = z.object({
                name: z.string({required_error: "Name is required"}).trim().min(3),
                price: z.number({required_error: "Price is required"}).gt(0, {message: "price must be positive"})
            })

            const {name, price} = bodySchema.parse(req.body)

            await knex<ProducRepository>("products").insert({name, price})

            return res.status(201).json()
        } catch (error) {
            next(error)
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const id = z.coerce.number().int().positive().parse(req.params.id)

            const product = await knex<ProducRepository>("products").select().where({id}).first()

            if(!product){
                throw new AppError("Product not found")
            }

            const bodySchema = z.object({
                name: z.string({required_error: "Name is required"}).trim().min(3),
                price: z.number({required_error: "Price is required"}).gt(0, {message: "price must be positive"})
            })

            const {name, price} = bodySchema.parse(req.body)

            await knex<ProducRepository>("products").update({name, price, updated_at: knex.fn.now()}).where({id})

            return res.json()

        } catch (error) {
            next(error)
        }

    }

    async remove(req: Request, res: Response, next: NextFunction){
        try {
            const id = z.coerce.number().int().positive().parse(req.params.id)

            const product = await knex<ProducRepository>("products").select().where({id}).first()

            if(!product){
                throw new AppError("Product not found")
            }

            await knex<ProducRepository>("products").delete().where({id})

            return res.json({id})

        } catch (error) {
            next(error)
        }
    }
}

export {ProductController}