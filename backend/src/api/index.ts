import { Router } from "express";
import { crudRoutes } from "./routes/shortlinks";

export const routes = () => {
    const router = Router();

    crudRoutes(router);

    return router;
};
