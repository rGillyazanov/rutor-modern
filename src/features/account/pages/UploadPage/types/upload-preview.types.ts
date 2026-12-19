export type UploadPreviewModel = {
  source: HTMLElement;
  title: string;
  images: string[];
  sections: {
    id: string;
    title: string;
    rows: { id: string; label: string; value: string; href?: string }[];
  }[];
  incomplete: boolean;
};
