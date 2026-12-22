/** Shows and hides the card used for the menu and the result screens. */
export class Overlay {
  constructor(root, card) {
    this.root = root;
    this.card = card;
  }
  show(html, variant = "dialog") {
    this.card.innerHTML = html;
    this.root.dataset.variant = variant;
    this.root.style.display = "flex";
    document.body.dataset.screen = variant === "menu" ? "menu" : "game";
  }
  hide() {
    this.root.style.display = "none";
    document.body.dataset.screen = "game";
  }
}
