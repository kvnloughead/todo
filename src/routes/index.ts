import { Router } from "express";

import { getHealth } from "../controllers/index.ts";

export const router: Router = Router();

router.get("/health", getHealth);
