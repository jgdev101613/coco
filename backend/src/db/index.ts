import { drizzle } from "drizzle-orm/node-postgres";
import { ENV } from "../config/env.config";
import pg from "pg";

import * as schema from "./schema";

const pool = new pg.Pool({ connectionString: ENV.DATABASE_URL });

export const db = drizzle(pool, { schema });
