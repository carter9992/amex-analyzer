export type PointsMultiplierRule = {
  /** Matches against NormalizedTx.amexCategory. */
  match: RegExp;
  multiplier: number;
  note: string;
};

export type PointsConfig = {
  base: number;
  categoryMultipliers: PointsMultiplierRule[];
  excludeCategories: RegExp[];
  /** If true and parser saw a "points" column in the file, use that value. */
  honorExistingPointsColumn: boolean;
};

export type PointsPerTx = {
  pointsEarned: number;
  multiplier: number;
  note?: string;
};
