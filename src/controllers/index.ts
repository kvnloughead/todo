import type { Request, Response } from "express";

import type { Health } from "../models/index.ts";

export function getHealth(_req: Request, res: Response<Health>): void {
  res.json({ status: "ok" });
}
