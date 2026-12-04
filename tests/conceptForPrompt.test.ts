import { describe, expect, it } from "vitest";
import { conceptForPrompt } from "@/lib/visual-lab/generateVisualConcept";

const LEVER_IDEAS = [
  "Fulcrum = pivot point",
  "Effort arm vs. load arm length",
  "Mechanical advantage",
  "First-class lever layout",
];

describe("concept a scout sees for a prompt", () => {
  it("shows the matching scene for each known topic", () => {
    const lever = conceptForPrompt("how a lever works");
    expect(lever.title).toBe("How a Lever Works");
    expect(lever.explanation).toContain("A lever multiplies your force");
    expect(lever.keyConcepts).toEqual(LEVER_IDEAS);
    expect(lever.encouragement).toContain("mechanical advantage");

    const leaf = conceptForPrompt("photosynthesis in a leaf");
    expect(leaf.title).toBe("Photosynthesis in a Leaf");
    expect(leaf.explanation).toContain("chloroplasts");
    expect(leaf.keyConcepts).toContain("Chlorophyll captures photons");
    expect(leaf.encouragement).toContain("makes its own food");

    const pulley = conceptForPrompt("simple machines pulley system");
    expect(pulley.title).toBe("Simple Machines: Pulley System");
    expect(pulley.explanation).toContain("Pulleys redirect force");
    expect(pulley.keyConcepts).toContain("Fixed vs. movable pulley");

    const water = conceptForPrompt("water cycle");
    expect(water.title).toBe("The Water Cycle");
    expect(water.explanation).toContain("Water never disappears");
    expect(water.keyConcepts).toContain("Evaporation from heat");
    expect(water.encouragement).toContain("The cycle never stops");
  });

  it("shows every known topic when the whole set is correct", () => {
    const prompts = [
      ["how a lever works", "How a Lever Works"],
      ["photosynthesis in a leaf", "Photosynthesis in a Leaf"],
      ["simple machines pulley system", "Simple Machines: Pulley System"],
      ["water cycle", "The Water Cycle"],
    ] as const;

    const titles = prompts.map(([prompt]) => conceptForPrompt(prompt).title);
    expect(titles).toEqual(prompts.map(([, title]) => title));
  });

  it("still picks the topic from a partial keyword", () => {
    expect(conceptForPrompt("fulcrum").title).toBe("How a Lever Works");
    expect(conceptForPrompt("chloro").title).toBe("Photosynthesis in a Leaf");
    expect(conceptForPrompt("simple machine").title).toBe(
      "Simple Machines: Pulley System"
    );
    expect(conceptForPrompt("rain").title).toBe("The Water Cycle");
    expect(conceptForPrompt("  LEVER  ").title).toBe("How a Lever Works");
    expect(conceptForPrompt("underwater basket weaving").title).toBe(
      "The Water Cycle"
    );
  });

  it("shows the lever scene with the typed words when nothing matches", () => {
    const result = conceptForPrompt("banana bread recipe");
    expect(result.title).toBe("Banana bread recipe");
    expect(result.explanation).toContain("A lever multiplies your force");
    expect(result.keyConcepts).toEqual(LEVER_IDEAS);
    expect(result.encouragement).toContain("mechanical advantage");
  });

  it("prefers the lever when a prompt names a lever and the water cycle", () => {
    const result = conceptForPrompt("lever in the water cycle");
    expect(result.title).toBe("How a Lever Works");
    expect(result.keyConcepts).toEqual(LEVER_IDEAS);
  });

  it("uses the default lever title for an empty or very short prompt", () => {
    for (const prompt of ["", "   ", "ab", "how"]) {
      const result = conceptForPrompt(prompt);
      expect(result.title).toBe("How a Lever Works");
      expect(result.explanation).toContain("A lever multiplies your force");
      expect(result.keyConcepts).toEqual(LEVER_IDEAS);
    }
  });
});
