import { ElementNode } from "lexical";

// Only parsed BB attributes reach the editor. They are never inserted as HTML.
export class BbNode extends ElementNode {
  constructor(
    readonly tag = "",
    readonly value = "",
    key?: string
  ) {
    super(key);
  }
  static getType() {
    return "rutor-bb";
  }
  static clone(node: BbNode) {
    return new BbNode(node.tag, node.value, node.__key);
  }
  isInline() {
    return true;
  }
  createDOM() {
    const span = document.createElement("span");
    span.dataset.bb = this.tag;
    if (
      this.tag === "color" &&
      /^(?:#[0-9a-f]{3,8}|[a-z]{3,20})$/i.test(this.value)
    )
      span.style.color = this.value;
    if (this.tag === "quote" && this.value)
      span.dataset.author = this.value + " · ";
    return span;
  }
  updateDOM() {
    return false;
  }
}
