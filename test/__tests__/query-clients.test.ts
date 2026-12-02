import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Every test file under `dir`, recursively. */
function testFilesIn(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name: string): boolean => /\.test\.tsx?$/u.test(name))
    .map((name: string): string => path.join(dir, name));
}

/** A client constructed in a test, and one constructed straight into `trackQueryClient(…)`. */
const CONSTRUCTED = /\bnew\s+QueryClient\(/gu;
const CONSTRUCTED_TRACKED = /\btrackQueryClient\(\s*new\s+QueryClient\(/gu;

/** How many clients `source` constructs without handing them to `trackQueryClient`. */
function untrackedClients(source: string): number {
  const constructed = source.match(CONSTRUCTED)?.length ?? 0;
  const tracked = source.match(CONSTRUCTED_TRACKED)?.length ?? 0;
  return constructed - tracked;
}

describe("untrackedClients", () => {
  it("counts a bare client, and not one constructed into trackQueryClient", () => {
    const bare = ["const client = new", "QueryClient();"].join(" ");
    const tracked = ["return trackQueryClient(\n    new", "QueryClient({ defaultOptions: {} })\n  );"].join(" ");

    expect(untrackedClients(bare)).toBe(1);
    expect(untrackedClients(tracked)).toBe(0);
    expect(untrackedClients(`${bare}\n${tracked}`)).toBe(1);
    expect(untrackedClients("const client = createTestQueryClient();")).toBe(0);
  });
});

describe("the mobile tests", () => {
  // A client nobody disposes keeps its cache timers: on 2026-11-22 one in the starter kit's mobile app held a Jest
  // worker open for its whole 5-minute gcTime after the last test ("A worker process has failed to exit gracefully").
  it("hand every query client they construct to test/query-clients for disposal", () => {
    const root = path.resolve(__dirname, "../..");
    const files = [...testFilesIn(path.join(root, "src")), ...testFilesIn(path.join(root, "test"))];

    const leaking = files.filter((file: string): boolean => untrackedClients(readFileSync(file, "utf8")) > 0);

    expect(files.length).toBeGreaterThan(0);
    expect(leaking.map((file: string): string => path.relative(root, file))).toEqual([]);
  });
});
