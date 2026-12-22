// Inventory: what the player has found, rendered as slots under the room.
export const ITEMS = {
  brassKey: { icon: "🗝️", name: "Brass Key", blurb: "A heavy brass key. It smells faintly of cedar." },
  crank: { icon: "⚙️", name: "Crank Handle", blurb: "An iron crank with a square socket — made to wind a mechanism." },
};

export class Inventory {
  constructor(element, onSelect) {
    this.element = element;
    this.onSelect = onSelect;
    this.held = [];        // item ids, in the order found
    this.selected = null;  // item id the player has clicked, or null
    this.render();
  }

  has(id) { return this.held.includes(id); }

  add(id) {
    if (!this.has(id)) this.held.push(id);
    this.render();
  }

  render() {
    this.element.innerHTML = "";
    const slots = Math.max(3, this.held.length);
    for (let i = 0; i < slots; i++) {
      const id = this.held[i];
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "inv-slot" + (id ? " filled" : "") + (id && id === this.selected ? " selected" : "");
      if (id) {
        slot.innerHTML = `<span class="inv-icon">${ITEMS[id].icon}</span><span>${ITEMS[id].name}</span>`;
        slot.title = ITEMS[id].blurb;
        slot.addEventListener("click", () => {
          this.selected = this.selected === id ? null : id;
          this.render();
          this.onSelect(id);
        });
      } else {
        slot.innerHTML = `<span class="inv-icon">·</span><span>empty</span>`;
        slot.disabled = true;
      }
      this.element.appendChild(slot);
    }
  }
}
