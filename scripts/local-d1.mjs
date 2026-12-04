import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const directory = new URL("../drizzle/", import.meta.url);

export function openLocalD1() {
  const database = new DatabaseSync(":memory:");
  const migrations = readdirSync(directory).filter((name) => name.endsWith(".sql")).sort();
  for (const file of migrations) database.exec(readFileSync(new URL(file, directory), "utf8"));

  return {
    close: () => database.close(),
    prepare(sql) {
      const statement = database.prepare(sql);
      const bound = (...values) => ({
        first: () => statement.get(...values),
        run: () => ({ meta: statement.run(...values) })
      });
      return { ...bound(), bind: bound };
    },
    batch(statements) {
      database.exec("BEGIN");
      try {
        const results = statements.map((statement) => statement.run());
        database.exec("COMMIT");
        return results;
      } catch (error) {
        database.exec("ROLLBACK");
        throw error;
      }
    }
  };
}
