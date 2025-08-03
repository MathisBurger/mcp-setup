import { createServer } from "mcp-server";
import pkg from "pg";
const { Client } = pkg;

const client = new Client({
  host: process.env.PG_HOST || "host.docker.internal",
  user: process.env.PG_USER || "postgres",
  password: process.env.PG_PASSWORD || "password",
  database: process.env.PG_DATABASE || "mydb"
});
await client.connect();

createServer({
  name: process.env.SERVER_NAME || "postgres",
  port: 3001,
  tools: {
    query: async ({ sql }) => {
      const res = await client.query(sql);
      return res.rows;
    },
    schema: async () => {
      const res = await client.query(`
        SELECT table_name, column_name, data_type
        FROM information_schema.columns
        WHERE table_schema='public'
      `);
      return res.rows;
    }
  }
});