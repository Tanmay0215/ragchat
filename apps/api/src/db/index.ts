import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import dotenv from "dotenv";

dotenv.config();

const queryClient = postgres(process.env.DATABASE_URL as string);
export const db = drizzle(queryClient, { schema });


