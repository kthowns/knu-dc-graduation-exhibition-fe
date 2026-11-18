import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));

// Isolate each terminal and its HTTP transport without contacting the real API.
function fixture(fetch) {
  const cache = new Map();
  const context = vm.createContext({ fetch, Request, Response, AbortSignal, Error, URL });
  function load(relative) {
    const file = path.resolve(root, relative);
    if (cache.has(file)) return cache.get(file);
    const exports = {};
    cache.set(file, exports);
    const source = ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const execute = vm.runInContext(`(function(exports, require) { ${source}\n})`, context);
    execute(exports, (name) => {
      if (name === "@/data/http/client") return { getApiBaseUrl: () => "https://backend.test" };
      const target = name.startsWith("@/") ? path.resolve(root, name.slice(2)) : path.resolve(path.dirname(file), name);
      return load(`${target}.ts`);
    });
    return exports;
  }
  const { GuestbookTerminal } = load("features/guestbook/terminal/guestbook-terminal.ts");
  return { terminal: new GuestbookTerminal(), load };
}

const success = (data, status = 200) => Response.json({ data }, { status });

test("directory commands navigate absolute, relative and home paths", async () => {
  const { terminal, load } = fixture(() => assert.fail("Unexpected HTTP request"));
  assert.equal((await terminal.execute("pwd")).output, "/guest");
  assert.equal((await terminal.execute("cd ..")).nextPath, "/");
  assert.match((await terminal.execute("ls", "/")).output, /guest\//);
  assert.equal((await terminal.execute("cd guest", "/")).nextPath, "/guest");
  assert.equal((await terminal.execute("cd", "/")).nextPath, "/guest");
  assert.equal((await terminal.execute("cd /missing")).error, true);
  assert.equal((await terminal.execute("ls -x")).error, true);
  const { completeGuestbookCommand: complete } = load("features/guestbook/terminal/terminal.ts");
  assert.equal(complete("cd /g", 5).input, "cd /guest/");
});

test("virtual directories distinguish files, hidden entries and child directories", () => {
  const { load } = fixture(() => assert.fail("Unexpected HTTP request"));
  const { VirtualFile } = load("features/guestbook/filesystem/virtual-file.ts");
  const { VirtualDirectory } = load("features/guestbook/filesystem/virtual-directory.ts");
  const { VirtualFileSystem } = load("features/guestbook/filesystem/virtual-filesystem.ts");
  const file = new VirtualFile("message.txt", "hello");
  const directory = new VirtualDirectory("guest", [file, new VirtualFile(".hidden", "hidden"), new VirtualDirectory("notes")]);
  const filesystem = new VirtualFileSystem(new VirtualDirectory("", [directory]), "/guest");
  assert.equal(directory.get("message.txt"), file);
  assert.equal(file.content, "hello");
  assert.equal(directory.list().length, 2);
  assert.equal(directory.list(true).length, 3);
  assert.equal(filesystem.getDirectory("/guest/message.txt"), null);
  assert.equal(filesystem.resolveDirectory("message.txt/..", "/guest"), null);
  assert.equal(filesystem.resolveDirectory("~/notes", "/"), "/guest/notes");
  assert.equal(filesystem.resolveDirectory("../../..", "/guest"), "/");
  assert.equal(filesystem.formatPath("/guest/notes"), "~/notes");
});

test("gbwr waits for y and sends the exact author and content once", async () => {
  const calls = [];
  const { terminal } = fixture(async (url, options) => {
    calls.push({ url, options });
    return success({ id: "created" }, 201);
  });
  const preview = await terminal.execute("gbwr -a 김아무개 졸업 전시  재밌어요");
  assert.match(preview.output, /김아무개/);
  assert.match(preview.output, /졸업 전시  재밌어요/);
  assert.equal(calls.length, 0);
  assert.equal(terminal.awaitingConfirmation, true);
  const invalid = await terminal.execute("pwd");
  assert.equal(invalid.error, true);
  assert.equal(terminal.awaitingConfirmation, true);
  assert.equal(calls.length, 0);
  assert.equal((await terminal.execute(" Y ")).error, undefined);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].options.body), { authorName: "김아무개", content: "졸업 전시  재밌어요" });
  assert.equal(terminal.awaitingConfirmation, false);
  assert.equal((await terminal.execute("y")).error, true);
  assert.equal(calls.length, 1);
});

test("anonymous is the default and n cancels without sending", async () => {
  let sent;
  const { terminal } = fixture(async (_url, options) => {
    sent = JSON.parse(options.body);
    return success({ id: "created" }, 201);
  });
  assert.match((await terminal.execute("gbwr 재밌어요")).output, /anonymous/);
  await terminal.execute("n");
  assert.equal(sent, undefined);
  assert.equal(terminal.awaitingConfirmation, false);
  assert.equal((await terminal.execute("pwd")).output, "/guest");
  await terminal.execute("gbwr 재밌어요");
  await terminal.execute("y");
  assert.deepEqual(sent, { authorName: "anonymous", content: "재밌어요" });
});

test("invalid drafts are rejected before confirmation or HTTP", async () => {
  const { terminal } = fixture(() => assert.fail("Unexpected HTTP request"));
  for (const command of ["gbwr", "gbwr -a", "gbwr -a 이름", "gbwr -x 이름 내용", `gbwr -a ${"가".repeat(11)} 내용`, `gbwr ${"가".repeat(101)}`]) {
    assert.equal((await terminal.execute(command)).error, true, command);
    assert.equal(terminal.awaitingConfirmation, false);
  }
  assert.equal((await terminal.execute(`gbwr -a ${"가".repeat(10)} ${"나".repeat(100)}`)).error, undefined);
  assert.equal(terminal.awaitingConfirmation, true);
});

test("a pending POST cannot be submitted twice within the same session", async () => {
  let finish;
  let calls = 0;
  const { terminal } = fixture(() => {
    calls++;
    return new Promise((resolve) => { finish = resolve; });
  });
  await terminal.execute("gbwr hello");
  const pending = terminal.execute("y");
  assert.equal((await terminal.execute("y")).error, true);
  assert.equal(calls, 1);
  finish(success({ id: "created" }, 201));
  await pending;
  assert.equal(terminal.awaitingConfirmation, false);
});

test("server rejection does not leave confirmation active or resend automatically", async () => {
  let calls = 0;
  const { terminal } = fixture(async () => {
    calls++;
    return Response.json({ errorCode: "GUESTBOOK_0001", message: "방명록 작성 기간이 아닙니다.", errors: {} }, { status: 403 });
  });
  await terminal.execute("gbwr hello");
  const result = await terminal.execute("y");
  assert.equal(result.error, true);
  assert.equal(result.output, "(403) [GUESTBOOK_0001] 방명록 작성 기간이 아닙니다.");
  assert.equal(terminal.awaitingConfirmation, false);
  await terminal.execute("y");
  assert.equal(calls, 1);
});

test("gbls maps page numbers, shows entries and next-page navigation", async () => {
  const urls = [];
  const { terminal } = fixture(async (url) => {
    urls.push(url);
    return success({ content: [{ authorName: "방문자", content: "축하합니다", createdAt: "2026-11-12T00:00:00Z" }], totalPages: 3, hasNext: true });
  });
  const result = await terminal.execute("gbls 2");
  assert.equal(urls[0], "/guestbooks-data?page=1");
  assert.match(result.output, /방문자/);
  assert.match(result.output, /축하합니다/);
  assert.match(result.output, /gbls 3/);
  for (const command of ["gbls 0", "gbls -1", "gbls 1.5", "gbls abc", "gbls 1 2"]) {
    assert.equal((await terminal.execute(command)).error, true);
  }
  assert.equal(urls.length, 1);
});

test("gbls handles empty results and transport failure", async () => {
  const { terminal } = fixture(async () => success({ content: [], totalPages: 0, hasNext: false }));
  assert.match((await terminal.execute("gbls")).output, /작성된 방명록이 없습니다/);
  assert.match((await terminal.execute("gbls 2")).output, /해당 페이지/);
  const failed = fixture(async () => { throw new Error("Connection failed"); }).terminal;
  assert.equal((await failed.execute("gbls")).error, true);
});

test("new commands appear in help and completion", async () => {
  const { terminal, load } = fixture(() => assert.fail("Unexpected HTTP request"));
  const help = await terminal.execute("help");
  assert.match(help.output, /gbls/);
  assert.match(help.output, /gbwr/);
  const { completeGuestbookCommand: complete } = load("features/guestbook/terminal/terminal.ts");
  assert.equal(complete("gbw", 3).input, "gbwr ");
  assert.equal(complete("gbwr -", 6).input, "gbwr -a");
  assert.match((await terminal.execute("help gbwr")).output, /anonymous/);
});

test("route validates inputs and forwards only the supported request fields", async () => {
  const calls = [];
  const { load } = fixture(async (url, options) => {
    calls.push({ url, options });
    return success({ id: "created" }, options.method === "POST" ? 201 : 200);
  });
  const route = load("app/(data)/guestbooks-data/route.ts");
  assert.equal((await route.GET(new Request("https://frontend.test/guestbooks-data?page=-1"))).status, 400);
  for (const body of ["{", "{}", '{"authorName":1,"content":"hello"}', JSON.stringify({ authorName: "anonymous", content: "x".repeat(101) })]) {
    assert.equal((await route.POST(new Request("https://frontend.test/guestbooks-data", { method: "POST", body }))).status, 400);
  }
  assert.equal(calls.length, 0);
  await route.GET(new Request("https://frontend.test/guestbooks-data?page=1"));
  assert.match(calls[0].url, /\/api\/v1\/guestbooks\?page=1&size=20&sort=createdAt,desc$/);
  const response = await route.POST(new Request("https://frontend.test/guestbooks-data", {
    method: "POST", body: JSON.stringify({ authorName: "anonymous", content: "hello", extra: "ignored" }),
  }));
  assert.equal(response.status, 201);
  assert.deepEqual(JSON.parse(calls[1].options.body), { authorName: "anonymous", content: "hello" });
});

test("route preserves backend ErrorResponse and HTTP status for all failures", async () => {
  const request = () => new Request("https://frontend.test/guestbooks-data", {
    method: "POST", body: JSON.stringify({ authorName: "anonymous", content: "hello" }),
  });
  for (const status of [400, 403, 404, 409, 500]) {
    const error = { errorCode: "TEST_ERROR", message: `서버 오류 ${status}`, errors: { content: "상세 오류" } };
    const route = fixture(async () => Response.json(error, { status })).load("app/(data)/guestbooks-data/route.ts");
    const response = await route.POST(request());
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), error);
    const terminal = fixture(async () => Response.json(error, { status })).terminal;
    assert.equal((await terminal.execute("gbls")).output, `(${status}) [${error.errorCode}] ${error.message}`);
  }
  const offline = fixture(async () => { throw new Error("offline"); }).load("app/(data)/guestbooks-data/route.ts");
  assert.equal((await offline.POST(request())).status, 502);
});

test("non-JSON errors still display the original HTTP status", async () => {
  const { terminal } = fixture(async () => new Response("Not Found", { status: 404 }));
  assert.equal((await terminal.execute("gbls")).output, "(404) 방명록 요청에 실패했습니다.");
});
