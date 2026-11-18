import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));

function fixture(fetch) {
  const modules = new Map();
  const context = vm.createContext({
    fetch, URL, AbortSignal,
    process: { env: { API_BASE_URL: "https://backend.test", CDN_URL: "https://cdn.test" } },
  });
  function load(relative) {
    const file = path.resolve(root, relative);
    if (modules.has(file)) return modules.get(file);
    const exports = {};
    modules.set(file, exports);
    const source = ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    vm.runInContext(`(function(exports, require) { ${source}\n})`, context)(exports, (name) => {
      if (name === "server-only") return {};
      return load(`${name.replace("@/", "")}.ts`);
    });
    return exports;
  }
  return load("data/repositories/common-images.ts").getCommonImages;
}

const image = (id, priority, type = "EXHIBITION_VIEW") => ({ id, priority, type, name: `사진 ${id}`, url: `/api/images/${id}.jpg` });
const page = (content, current = 0, hasNext = false) => Response.json({ data: { content, page: current, hasNext, size: 100, totalPages: hasNext ? 2 : 1, totalElements: content.length } });

test("fetches every page for the selected type, preserves priority order and resolves relative image URLs", async () => {
  const calls = [];
  const getImages = fixture(async (url) => {
    calls.push(url);
    return calls.length === 1 ? page([image("second", 2)], 0, true) : page([image("first", 1)], 1);
  });
  const images = await getImages("EXHIBITION_VIEW");
  assert.deepEqual(calls, [
    "https://backend.test/api/v1/common-images/exhibition-view?page=0&size=100",
    "https://backend.test/api/v1/common-images/exhibition-view?page=1&size=100",
  ]);
  assert.equal(images.map(item => item.id).join(","), "first,second");
  assert.equal(images[0].url, "https://cdn.test/api/images/first.jpg");
});

test("making-process uses its own endpoint and accepts an empty page", async () => {
  const getImages = fixture(async (url) => {
    assert.equal(url, "https://backend.test/api/v1/common-images/making-process?page=0&size=100");
    return page([]);
  });
  assert.equal((await getImages("MAKING_PROCESS")).length, 0);
});

test("API errors propagate instead of presenting fake sample content", async () => {
  const getImages = fixture(async () => Response.json({ message: "unavailable" }, { status: 500 }));
  await assert.rejects(getImages("EXHIBITION_VIEW"), { name: "ApiError", status: 500 });
});

test("rejects empty continuing pages, incorrect page indices, wrong image types and unsafe URLs", async () => {
  for (const response of [
    () => page([], 0, true),
    () => page([], 1),
    () => page([image("wrong-type", 1, "MAKING_PROCESS")]),
    () => page([{ ...image("unsafe", 1), url: "javascript:alert(1)" }]),
  ]) {
    const getImages = fixture(async () => response());
    await assert.rejects(getImages("EXHIBITION_VIEW"));
  }
});
