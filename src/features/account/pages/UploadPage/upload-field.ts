import type { UploadControl } from "@/features/account/pages/UploadPage/types/upload-control.types";
import { readText } from "@/core/site/services/read-text";

// Keep the site's controls in the light DOM so its form, validation and BB-code handlers still own them.
export class UploadField {
  readonly host = document.createElement("span");
  readonly shadow = this.host.attachShadow({ mode: "open" });
  readonly label: string;
  private readonly originalLabel: string;

  constructor(readonly control: UploadControl) {
    this.originalLabel = control.getAttribute("aria-label");
    this.label =
      this.originalLabel ||
      readText(control.closest("tr")?.querySelector("th")) ||
      control.id;
    this.shadow.adoptedStyleSheets =
      document.getElementById("rm-root").shadowRoot.adoptedStyleSheets;
    this.host.dataset.uploadControl = control.type;
    if (!this.originalLabel && !/button|submit/.test(control.type))
      control.setAttribute("aria-label", this.label);
    control.before(this.host);
    this.host.append(control);
  }

  restore() {
    if (!this.originalLabel) this.control.removeAttribute("aria-label");
    this.host.replaceWith(this.control);
  }
}
