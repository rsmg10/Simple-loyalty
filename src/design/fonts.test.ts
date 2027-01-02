import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fontFaces, fonts } from "./tokens";

// next/font needs literal options, so src/design/fonts.ts repeats the
// variable names and weights from the tokens. This keeps them in step.
const source = readFileSync(join(__dirname, "fonts.ts"), "utf8");

function loaderOptions(name: string): string {
  const match = source.match(new RegExp(`${name}\\(\\{([\\s\\S]*?)\\}\\);`));
  if (!match) throw new Error(`No ${name}() call in fonts.ts`);
  return match[1];
}

const loaders = { display: "Readex_Pro", sans: "IBM_Plex_Sans_Arabic", mono: "IBM_Plex_Mono" } as const;

describe("font loading", () => {
  for (const [role, loader] of Object.entries(loaders) as [keyof typeof loaders, string][]) {
    it(`loads ${role} with the token's variable and weights`, () => {
      const options = loaderOptions(loader);
      const face = fontFaces[role];
      expect(options).toContain(`variable: "${face.variable}"`);
      expect(options).toContain(`weight: [${face.weights.map((w) => `"${w}"`).join(", ")}]`);
      expect(fonts[role][0]).toBe(`var(${face.variable})`);
    });
  }
});
