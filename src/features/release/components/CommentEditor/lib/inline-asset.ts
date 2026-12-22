import { DecoratorNode } from "lexical";

// Keep the tracker's exact code for copy, undo and BBCode mode.
export class InlineAsset extends DecoratorNode<null> {
  constructor(
    readonly source = "",
    readonly markup = "",
    readonly kind: "smile" | "img" | "url" = "img",
    readonly label = "",
    key?: string
  ) {
    super(key);
  }

  static getType() {
    return "rutor-asset";
  }

  static clone(node: InlineAsset) {
    return new InlineAsset(
      node.source,
      node.markup,
      node.kind,
      node.label,
      node.__key
    );
  }

  getTextContent() {
    return this.markup;
  }

  createDOM() {
    if (this.kind === "url") {
      const link = document.createElement("a");
      link.dataset.bb = "url";
      link.dataset.rmComment = "";
      link.href = this.source;
      link.title = this.source;
      link.textContent = this.label;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      return link;
    }
    const span = document.createElement("span");
    span.dataset.bb = this.kind;
    const image = document.createElement("img");
    image.alt = this.kind === "smile" ? this.markup : "Изображение";
    image.referrerPolicy = "no-referrer";
    image.draggable = false;
    image.onerror = () => {
      span.textContent =
        this.kind === "smile"
          ? this.markup
          : "Не удалось загрузить изображение";
    };
    image.src = this.source;
    span.append(image);
    return span;
  }

  updateDOM() {
    return false;
  }

  decorate(): null {
    return null;
  }
}
