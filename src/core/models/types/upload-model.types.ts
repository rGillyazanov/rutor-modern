export type UploadModel = {
  content: Element;
  template: HTMLSelectElement;
  remember: HTMLInputElement | null;
  rules: { slot: string; title: string }[];
};
