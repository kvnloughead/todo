import { STATUS_CODES } from "node:http";

import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";

import type { ApiError } from "./models/index.ts";
import { router } from "./routes/index.ts";

function parsePort(value: string): number {
  const port = Number(value);
  if (!/^\d+$/.test(value) || port > 65_535) {
    throw new Error(`Invalid PORT: "${value}"`);
  }
  return port;
}

const port = parsePort(process.env["PORT"] ?? "3000");
const app = express();

app.disable("x-powered-by");
app.use(express.json());
app.use(router);

// Express responds with HTML by default, so handle 404s and errors as JSON.
app.use((_req: Request, res: Response<ApiError>) => {
  res.status(404).json({ error: "Not Found" });
});

app.use(
  (
    error: unknown,
    _req: Request,
    res: Response<ApiError>,
    next: NextFunction,
  ) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    const status = getErrorStatus(error);
    if (status >= 500) console.error(error);
    res.status(status).json({ error: STATUS_CODES[status] ?? "Error" });
  },
);

// Middleware such as express.json() attaches a status to the errors it throws.
function getErrorStatus(error: unknown): number {
  if (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 600
  ) {
    return error.status;
  }
  return 500;
}

const server = app.listen(port, (error?: Error) => {
  if (error) throw error;
  console.log(`Listening on port ${String(port)}`);
});

// Node runs as PID 1 in the container, where signals have no default handler.
function shutdown(): void {
  server.close();
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
