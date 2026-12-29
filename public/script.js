import { endorsements } from "./data/endorsements.js";
import { products } from "./data/products.js";
import { endorsementForProduct } from "./lib/endorsement.js";

const caption = document.getElementById("caption");
const customBtn = document.getElementById("custom-btn");
const productInput = document.getElementById("product-input");
const inputError = document.getElementById("input-error");
const productsGrid = document.getElementById("products-grid");
const productAudio = new Audio();

function renderProducts() {
  productsGrid.innerHTML = products
    .map(
      (product) => `
    <button type="button" class="product-card" data-product="${escapeAttr(product.name)}">
      <img class="product-card-image" src="${escapeAttr(product.image)}" alt="${escapeAttr(product.name)} — ${escapeAttr(product.tagline)}" data-audio="${escapeAttr(product.audio)}" loading="lazy">
      <div class="product-card-body">
        <p class="product-card-name">${escapeHtml(product.name)}</p>
        <p class="product-card-tagline">${escapeHtml(product.tagline)}</p>
      </div>
    </button>
  `
    )
    .join("");

  productsGrid.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", () => {
      const image = card.querySelector(".product-card-image");
      productInput.value = card.dataset.product;
      clearInputError();
      playProductAudio(image && image.dataset.audio);
      productInput.focus();
    });
  });
}

function playProductAudio(src) {
  if (!src) return;

  productAudio.pause();
  productAudio.currentTime = 0;
  productAudio.src = src;
  productAudio.play().catch(() => {});
}

function escapeHtml(text) {
  const el = document.createElement("span");
  el.textContent = text;
  return el.innerHTML;
}

function escapeAttr(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function setCaption(text) {
  caption.textContent = text;
}

function clearInputError() {
  inputError.textContent = "";
  inputError.classList.add("hidden");
}

function showInputError(message) {
  inputError.textContent = message;
  inputError.classList.remove("hidden");
}

function generateCustomEndorsement() {
  clearInputError();
  const result = endorsementForProduct(productInput.value, endorsements);

  if (result.error) {
    showInputError(result.error);
    if (!productInput.value.trim()) {
      productInput.focus();
    }
    return;
  }

  setCaption(result.caption);
}

customBtn.addEventListener("click", generateCustomEndorsement);

productInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    generateCustomEndorsement();
  }
});

productInput.addEventListener("input", () => {
  if (inputError.textContent) {
    clearInputError();
  }
});

function startFakeCountdown() {
  const countdownEl = document.getElementById("fake-countdown");
  if (!countdownEl) return;

  let seconds = 599;

  setInterval(() => {
    seconds = seconds > 0 ? seconds - 1 : 599;
    const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    countdownEl.textContent = `${mins}:${secs}`;
  }, 1000);
}

function setupPhoneBubble() {
  const bubble = document.getElementById("phone-bubble");
  const note = document.getElementById("phone-bubble-note");
  if (!bubble || !note) return;

  bubble.addEventListener("click", () => {
    note.hidden = false;
  });
}

renderProducts();
startFakeCountdown();
setupPhoneBubble();
