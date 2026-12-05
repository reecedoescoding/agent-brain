import test, { describe } from "node:test"
import assert from "node:assert"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { readSiteConfig } from "./siteConfig"

function file(text: string | null): string {
  const p = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "site-")), "site.config.json")
  if (text !== null) fs.writeFileSync(p, text)
  return p
}

describe("readSiteConfig", () => {
  test("launched true", () => assert.strictEqual(readSiteConfig(file('{"launched":true}')).launched, true))
  test("launched false", () => assert.strictEqual(readSiteConfig(file('{"launched":false}')).launched, false))
  test("missing file is not launched", () => assert.strictEqual(readSiteConfig(file(null)).launched, false))
  test("malformed JSON is not launched", () => assert.strictEqual(readSiteConfig(file("{launched:")).launched, false))
  test("only boolean true launches", () => assert.strictEqual(readSiteConfig(file('{"launched":"yes"}')).launched, false))
})
