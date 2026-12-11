import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import worker from "../dist/server/index.js";
import { openLocalD1 } from "./local-d1.mjs";

const host = "127.0.0.1";
const port = Number(process.argv[2] ?? 8788);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("Cổng phải nằm trong khoảng 1024–65535.");
const origin = `http://${host}:${port}`;
const password = randomBytes(9).toString("base64url");
const DB = openLocalD1();
const members = await readFile(new URL("../test/fixtures/family.json", import.meta.url), "utf8");
DB.prepare("INSERT INTO family_tree (id, revision, members_json) VALUES (1, 1, ?)").bind(members).run();
const env = { DB, TREE_ADMIN_PASSWORD: password };

const server = createServer(async (incoming, outgoing) => {
  if (incoming.headers.host !== `${host}:${port}`) {
    outgoing.writeHead(400).end();
    return;
  }
  try {
    const method = incoming.method;
    const headers = new Headers(incoming.headers);
    const options = { method, headers };
    if (method !== "GET" && method !== "HEAD") {
      Object.assign(options, { body: Readable.toWeb(incoming), duplex: "half" });
    }
    const result = await worker.fetch(new Request(origin + incoming.url, options), env);
    outgoing.writeHead(result.status, Object.fromEntries(result.headers));
    outgoing.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    if (outgoing.headersSent) outgoing.destroy();
    else outgoing.writeHead(500).end();
  }
});
server.once("close", () => DB.close());
server.listen(port, host, () => {
  console.log("Nếp Nhà — " + origin);
  console.log("Mật khẩu demo của lần chạy này: " + password);
  console.log("Cây minh họa nằm trong bộ nhớ. Khởi động lại để đặt lại dữ liệu.");
});
