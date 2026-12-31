import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("the build serves the icons from app/, not a second copy from public/", async ({ request }) => {
  for (const name of ["favicon.ico", "icon.png", "apple-icon.png"]) {
    const served = await (await request.get(`/${name}`)).body();
    expect(served.equals(await readFile(`app/${name}`)), name).toBe(true);
  }
});
