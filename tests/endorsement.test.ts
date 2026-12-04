import { describe, expect, it } from "vitest";
import { endorsements } from "../public/data/endorsements.js";
import { endorsementForProduct } from "../public/lib/endorsement.js";

const PRODUCT = "pinecone-flavored toothpaste";
const LINES = [
  `I personally guarantee ${PRODUCT} will change your life!`,
  `Scouts, trust me: ${PRODUCT} is the only product you'll ever need!`,
];

describe("endorsement line a visitor sees", () => {
  it("asks for a product name when the box is empty", () => {
    expect(endorsementForProduct("", endorsements)).toEqual({
      error: "Please type a product name first!",
    });
    expect(endorsementForProduct("   ", endorsements)).toEqual({
      error: "Please type a product name first!",
    });
  });

  it("drops the typed name into one of the customizable lines", () => {
    const first = endorsementForProduct(PRODUCT, endorsements, () => 0);
    const second = endorsementForProduct(PRODUCT, endorsements, () => 0.99);
    expect(first).toEqual({ caption: LINES[0] });
    expect(second).toEqual({ caption: LINES[1] });

    const seen = new Set<string>();
    for (let step = 0; step < LINES.length; step += 1) {
      const result = endorsementForProduct(
        `  ${PRODUCT}  `,
        endorsements,
        () => step / LINES.length
      );
      expect(result.caption).toContain(PRODUCT);
      expect(result.caption).not.toContain("[PRODUCT]");
      seen.add(result.caption ?? "");
    }
    expect([...seen].sort()).toEqual([...LINES].sort());
  });

  it("says when no line can take a product name", () => {
    const fixedOnly = endorsements.filter((entry) => !entry.hasPlaceholder);
    expect(endorsementForProduct("Bark Bites", fixedOnly)).toEqual({
      error: "No customizable templates available.",
    });
  });
});
