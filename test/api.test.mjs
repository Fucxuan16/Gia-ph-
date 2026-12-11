import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import worker from "../dist/server/index.js";
import { openLocalD1 } from "../scripts/local-d1.mjs";

const origin = "http://127.0.0.1:8788";
const route = "/api/tree";
const session = "/api/admin/session";
const fixture = JSON.parse(await readFile(new URL("fixtures/family.json", import.meta.url), "utf8"))
  .map((member) => ({ ...member, spouseIds: member.spouseIds ?? [] }));

function setup(t) {
  const DB = openLocalD1();
  t.after(() => DB.close());
  const env = { DB, TREE_ADMIN_PASSWORD: randomUUID() };
  const request = (path, method = "GET", data, custom = {}) => worker.fetch(
    new Request(origin + path, {
      method,
      headers: { Origin: origin, "Content-Type": "application/json", ...custom },
      ...(data === undefined ? {} : { body: JSON.stringify(data) })
    }), env
  );
  const signIn = (password = env.TREE_ADMIN_PASSWORD, headers) => request(session, "POST", { password }, headers);
  const admin = async () => {
    const response = await signIn();
    assert.equal(response.status, 200);
    return { Cookie: response.headers.getSetCookie()[0].split(";")[0] };
  };
  return { DB, request, signIn, admin };
}

test("TC01 — trang và tài nguyên font được phục vụ", async (t) => {
  const { request } = setup(t);
  assert.match(await (await request("/")).text(), /Cây gia phả/);
  const font = await request("/fonts/lora-vietnamese.woff2");
  assert.equal(font.headers.get("content-type"), "font/woff2");
  assert.equal(Buffer.from(await font.arrayBuffer()).subarray(0, 4).toString(), "wOF2");
  const kinship = await request("/kinship.js");
  assert.equal(kinship.status, 200);
  assert.match(kinship.headers.get("content-type"), /^text\/javascript/);
  assert.match(await kinship.text(), /export function findRelationship/);
});
test("TC02 — khách đọc cây trống hoặc chung, không có quyền sửa", async (t) => {
  const { request, admin } = setup(t);
  assert.deepEqual(await (await request(route)).json(), { revision: 0, members: [], canEdit: false });
  await request(route, "PUT", { revision: 0, members: fixture }, await admin());
  assert.deepEqual(await (await request(route)).json(), { revision: 1, members: fixture, canEdit: false });
});
test("TC03 — sai mật khẩu trả 401, không cấp cookie", async (t) => {
  const { signIn } = setup(t);
  const response = await signIn("sai");
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("set-cookie"), null);
});
test("TC04 — mật khẩu đúng cấp phiên có cờ bảo vệ", async (t) => {
  const { signIn, request } = setup(t);
  const response = await signIn();
  assert.equal(response.status, 200);
  const cookie = response.headers.getSetCookie()[0];
  assert.match(cookie, /^__Host-nep-nha-admin=[a-f0-9]{64}; Path=\/; Max-Age=28800; Secure; HttpOnly; SameSite=Strict$/);
  assert.equal((await (await request(route, "GET", undefined, { Cookie: cookie.split(";")[0] })).json()).canEdit, true);
});
test("TC05 — khách gửi PUT bị từ chối", async (t) => {
  const { request } = setup(t);
  assert.equal((await request(route, "PUT", { revision: 0, members: fixture })).status, 403);
  assert.equal((await (await request(route)).json()).revision, 0);
});
test("TC06 — yêu cầu ghi khác origin bị từ chối", async (t) => {
  const { request, admin } = setup(t);
  const headers = { ...await admin(), Origin: "https://invalid.example" };
  assert.equal((await request(route, "PUT", { revision: 0, members: fixture }, headers)).status, 403);
  assert.equal((await request(session, "DELETE", undefined, headers)).status, 403);
});
test("TC07 — tạo gốc, thêm người và sửa tên qua nhiều lần lưu", async (t) => {
  const { request, admin } = setup(t);
  const headers = await admin();
  assert.equal((await request(route, "PUT", { revision: 0, members: fixture.slice(0, 1) }, headers)).status, 200);
  assert.equal((await request(route, "PUT", { revision: 1, members: fixture }, headers)).status, 200);
  const updated = fixture.map((member) => member.id === "an" ? { ...member, name: "  Phạm   Minh An (mẫu) " } : member);
  assert.equal((await request(route, "PUT", { revision: 2, members: updated }, headers)).status, 200);
  const tree = await (await request(route)).json();
  assert.equal(tree.revision, 3);
  assert.equal(tree.members.find((member) => member.id === "an").name, "Phạm Minh An (mẫu)");
});
test("TC08 — phiên bản cũ trả 409 và giữ dữ liệu mới", async (t) => {
  const { request, admin } = setup(t);
  const headers = await admin();
  const send = (members) => request(route, "PUT", { revision: 0, members }, headers);
  const responses = await Promise.all([send(fixture), send(fixture.slice(0, 1))]);
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
  const winner = await responses.find((r) => r.status === 200).json();
  assert.deepEqual((await (await request(route)).json()).members, winner.members);
});
test("TC09 — từ chối ID trùng, cha thiếu, hai gốc và nhánh có vòng", async (t) => {
  const { request, admin } = setup(t);
  const headers = await admin();
  const [root, child, sibling] = fixture;
  const variants = [
    [root, { ...child, id: root.id }],
    [root, { ...child, parentId: "khong-co" }],
    [root, { ...child, parentId: null }],
    [root, { ...child, parentId: sibling.id }, { ...sibling, parentId: child.id }]
  ];
  for (const members of variants) assert.equal((await request(route, "PUT", { revision: 0, members }, headers)).status, 400);
  assert.equal((await (await request(route)).json()).revision, 0);
});
test("TC10 — xóa nhánh đầy đủ được lưu, xóa cha bỏ sót con bị từ chối", async (t) => {
  const { request, admin } = setup(t);
  const headers = await admin();
  const save = (revision, members) => request(route, "PUT", { revision, members }, headers);
  assert.equal((await save(0, fixture)).status, 200);
  assert.equal((await save(1, fixture.filter((m) => m.id !== "an"))).status, 400);
  const rest = fixture.filter((m) => m.id !== "an" && m.parentId !== "an");
  assert.equal((await save(1, rest)).status, 200);
  assert.deepEqual((await (await request(route)).json()).members, rest);
  assert.equal((await save(2, [])).status, 200);
  assert.deepEqual((await (await request(route)).json()).members, []);
});
test("TC11 — thoát quản lý thu hồi phiên", async (t) => {
  const { request, admin } = setup(t);
  const headers = await admin();
  const response = await request(session, "DELETE", undefined, headers);
  assert.equal(response.status, 200);
  assert.match(response.headers.getSetCookie()[0], /Max-Age=0/);
  assert.equal((await request(route, "PUT", { revision: 0, members: fixture }, headers)).status, 403);
});
test("TC12 — phiên hết hạn mất quyền ghi", async (t) => {
  const { request, admin, DB } = setup(t);
  const headers = await admin();
  DB.prepare("UPDATE admin_sessions SET expires_at = 0").run();
  assert.equal((await request(route, "PUT", { revision: 0, members: fixture }, headers)).status, 403);
});
test("TC13 — giới hạn lần đăng nhập và phục hồi khi hết cửa sổ", async (t) => {
  const { signIn, DB } = setup(t);
  for (let index = 0; index < 6; index++) assert.equal((await signIn("sai")).status, 401);
  assert.equal((await signIn()).status, 429);
  DB.prepare("UPDATE admin_login_limits SET expires_at = 0").run();
  assert.equal((await signIn()).status, 200);
});
test("TC14 — kiểm tra giới hạn khối dữ liệu và nội dung sai", async (t) => {
  const { request, admin } = setup(t);
  const headers = await admin();
  const body = { revision: 0, members: fixture };
  assert.equal((await request(route, "PUT", body, { ...headers, "Content-Length": "1048577" })).status, 413);
  assert.equal((await request(route, "PUT", body, { ...headers, "Content-Type": "text/plain" })).status, 415);
  assert.equal((await request(route, "PUT", { ...body, revision: -1 }, headers)).status, 400);
});
test("TC15 — bộ dữ liệu tổng hợp 500 người đọc và ghi đúng", async (t) => {
  const { request, admin } = setup(t);
  const members = Array.from({length: 500}, (_, index) => ({
    id: "m-" + index,
    name: "Thành viên mô phỏng " + index,
    parentId: index === 0 ? null : "m-" + Math.floor((index - 1) / 3),
    spouseIds: []
  }));
  const headers = await admin();
  const then = performance.now();
  assert.equal((await request(route, "PUT", { revision: 0, members }, headers)).status, 200);
  assert.deepEqual((await (await request(route)).json()).members, members);
  t.diagnostic("Một lần PUT và GET trong tiến trình, SQLite bộ nhớ, 500 người: " + (performance.now() - then).toFixed(1) + " ms.");
});
