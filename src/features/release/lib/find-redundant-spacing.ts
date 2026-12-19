const blocks =
  "div,p,section,center,ul,ol,li,hr,table,tr,td,th,blockquote,fieldset,legend,h1,h2,h3,h4,h5,h6,pre";
const skip =
  "script,style,template,textarea,[hidden],[data-rm-hidden],img[data-broken]";

// A <br> can be the first element and still follow a line of plain text.
// Walk through inline wrappers without reading layout or changing the source DOM.
export function findRedundantSpacing(root: ParentNode): Element[] {
  const redundant: Element[] = [];
  const breaks: Element[] = [];
  let afterBlock = true;
  let previousRule = false;

  function flush(block: boolean): void {
    const keep = afterBlock || block ? 0 : 2;

    for (let index = keep; index < breaks.length; index++) {
      redundant.push(breaks[index]);
    }

    breaks.length = 0;
    afterBlock = block;
    previousRule = false;
  }

  function visit(parent: ParentNode): void {
    for (const node of parent.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()) {
        flush(false);
        continue;
      }

      if (!(node instanceof Element) || node.matches(skip)) {
        continue;
      }

      if (node.localName === "br") {
        breaks.push(node);
        continue;
      }

      if (node.localName === "hr") {
        if (previousRule) {
          redundant.push(node);
        }

        flush(true);
        previousRule = true;
        continue;
      }

      if (
        node.matches(
          "pre,code,img,video,iframe,svg,button,input,.hidewrap,.rm-accordion"
        )
      ) {
        flush(node.matches("pre,.hidewrap,.rm-accordion"));
        continue;
      }

      const block = node.matches(blocks);

      if (block) {
        flush(true);
      }

      visit(node);

      if (block) {
        flush(true);
      }
    }
  }

  visit(root);
  flush(true);

  return redundant;
}
