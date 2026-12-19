export type MediaReportData = {
  plain: string;
  groups: {
    name: string;
    fields: [label: string, value: string][];
  }[];
};
