import {
  Table,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/shared/ui/table";
import type { PreviewField } from "@/core/listing/types/preview-field.types";

export function PreviewTable({
  title,
  fields,
}: {
  title: string;
  fields: PreviewField[];
}) {
  if (!fields.length) return null;
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="overflow-hidden rounded-lg border">
        <Table
          className="preview-facts table-fixed"
          aria-label={title}
        >
          <TableBody>
            {fields.map(({ label, value }) => (
              <TableRow key={label + ":" + value}>
                {label && <TableHead scope="row">{label}</TableHead>}
                <TableCell colSpan={label ? 1 : 2}>{value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
