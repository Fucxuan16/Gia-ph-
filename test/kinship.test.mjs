import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { belongsToBranch, findRelationship } from "../web/kinship.js";

const family = JSON.parse(await readFile(new URL("fixtures/family.json", import.meta.url), "utf8"));
const byId = new Map(family.map((person) => [person.id, person]));

test("TC16 — tìm tổ tiên chung gần nhất của hai người khác nhánh", () => {
  assert.deepEqual(findRelationship(byId, "khoi", "binh"), {
    ancestorId: "lan", firstPath: ["lan", "an", "khoi"], secondPath: ["lan", "ha", "binh"]
  });
});

test("TC17 — hai người cùng cha hoặc mẹ trả về cùng một gốc gần", () => {
  assert.deepEqual(findRelationship(byId, "khoi", "ly"), {
    ancestorId: "an", firstPath: ["an", "khoi"], secondPath: ["an", "ly"]
  });
});

test("TC18 — xác định quan hệ trực hệ theo cả hai thứ tự chọn", () => {
  assert.deepEqual(findRelationship(byId, "lan", "khoi"), {
    ancestorId: "lan", firstPath: ["lan"], secondPath: ["lan", "an", "khoi"]
  });
  assert.deepEqual(findRelationship(byId, "khoi", "an"), {
    ancestorId: "an", firstPath: ["an", "khoi"], secondPath: ["an"]
  });
});

test("TC19 — từ chối cùng người, ID thiếu, vòng và hai cây rời nhau", () => {
  assert.equal(findRelationship(byId, "khoi", "khoi"), null);
  assert.equal(findRelationship(byId, "khoi", "missing"), null);
  const invalid = new Map([...byId, ["loop", { parentId: "loop" }], ["other", { parentId: null }]]);
  assert.equal(findRelationship(invalid, "loop", "khoi"), null);
  assert.equal(findRelationship(invalid, "other", "khoi"), null);
});

test("TC20 — nhánh gồm người đầu nhánh và hậu duệ, không gồm nhánh khác", () => {
  assert.equal(belongsToBranch(byId, "an", "an"), true);
  assert.equal(belongsToBranch(byId, "khoi", "an"), true);
  assert.equal(belongsToBranch(byId, "binh", "an"), false);
  assert.equal(belongsToBranch(byId, "missing", "an"), false);
});
