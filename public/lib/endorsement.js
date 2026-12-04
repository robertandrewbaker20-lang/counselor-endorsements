/**
 * Caption or error shown by the "Get Endorsement!" button.
 * `random` defaults to Math.random, which is how the page picks a line.
 */
export function endorsementForProduct(rawName, endorsementList, random = Math.random) {
  const product = rawName.trim();

  if (!product) {
    return { error: "Please type a product name first!" };
  }

  const templates = endorsementList.filter((entry) => entry.hasPlaceholder);
  if (templates.length === 0) {
    return { error: "No customizable templates available." };
  }

  const template = templates[Math.floor(random() * templates.length)];
  return { caption: template.text.replace("[PRODUCT]", product) };
}
