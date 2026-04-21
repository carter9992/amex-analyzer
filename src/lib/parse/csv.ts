import * as XLSX from "xlsx";
import { ColumnMap, ParsePreview } from "./types";
import { parseWorkbook } from "./workbook";

/** CSV is handled by xlsx.read with `type: "string"`, then the workbook path. */
export function parseCsv(text: string, overrideColumnMap?: ColumnMap): ParsePreview {
  const wb = XLSX.read(text, { type: "string" });
  const first = wb.SheetNames[0];
  const ws = wb.Sheets[first];
  const buf = Buffer.from(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
  // xlsx wrote the single sheet; re-parse via workbook path for consistent detection.
  void ws;
  return parseWorkbook(buf, overrideColumnMap);
}
