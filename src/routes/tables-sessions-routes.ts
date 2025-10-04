import { Router } from "express";
import { TableSessionsController } from "@/controllers/tables-sessions-controller";

const tableSessionsRoutes = Router()
const tablesSessionsController = new TableSessionsController()

tableSessionsRoutes.post("/", tablesSessionsController.create)
tableSessionsRoutes.get("/", tablesSessionsController.index)
tableSessionsRoutes.patch("/:id", tablesSessionsController.update)

export {tableSessionsRoutes}