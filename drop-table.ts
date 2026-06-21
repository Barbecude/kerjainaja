import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  const sql = neon(process.env.DATABASE_URL!);
  await sql`DROP TABLE IF EXISTS tasks;`;
  console.log("Table dropped");
}
main();
