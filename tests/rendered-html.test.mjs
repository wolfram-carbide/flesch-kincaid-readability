import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the readability evidence artifact", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /f-k-readability/i);
  assert.match(html, /Claude, speak as you might to a young child or a golden retriever/);
  assert.doesNotMatch(html, /\*almost|<sup>/i);
  assert.match(html, /Writing samples: Before and After/);
  assert.match(html, /Customise your score\. 70 is the default \(higher is better\)/);
  assert.match(html, /Four checks\. Zero homework/);
  assert.match(html, /Flesch Reading Ease/);
  assert.match(html, /github\.com\/wolfram-carbide\/f-k-readability/);
  assert.doesNotMatch(html, /\$flesch-kincaid-readability|Readability Lab/i);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Starter Project/i);
});
