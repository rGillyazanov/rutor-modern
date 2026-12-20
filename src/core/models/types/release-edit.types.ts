export type ReleaseEdit = {
  release: string;
  title: HTMLInputElement;
  body: HTMLTextAreaElement;
  category: HTMLSelectElement;
  owner: HTMLInputElement;
  extra: { label: string; input: HTMLInputElement }[];
  submit: HTMLButtonElement | HTMLInputElement;
  format?: HTMLAnchorElement;
  details?: HTMLElement;
};
