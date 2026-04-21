export type RawRow = Record<string, unknown>;

export type ColumnKey =
  | "date"
  | "description"
  | "amount"
  | "extendedDetails"
  | "statementAs"
  | "address"
  | "cityState"
  | "zip"
  | "country"
  | "reference"
  | "category"
  | "points";

/** Column letter/name mapping produced by auto-detect or the manual remap UI. */
export type ColumnMap = {
  [K in ColumnKey]?: string;
};

export type ParsePreview = {
  ok: boolean;
  sheetName: string | null;
  availableSheets: string[];
  headerRowIndex: number | null; // zero-based index within the sheet
  headers: string[];
  rowCount: number;
  sampleRows: RawRow[];
  columnMap: ColumnMap;
  missingRequired: ColumnKey[];
  warnings: string[];
};

export type NormalizedTx = {
  date: Date;
  description: string;
  statementAs: string | null;
  merchantNorm: string;
  amount: number; // negative = credit
  amexCategory: string | null;
  reference: string | null;
  rawExtended: string | null;
  isCredit: boolean;
  isLikelyDuplicate: boolean;
  tags: string[];
  /** If the file contained a points column, the raw number is captured here. */
  pointsFromFile: number | null;
};

export const REQUIRED_COLUMNS: ColumnKey[] = ["date", "description", "amount"];
