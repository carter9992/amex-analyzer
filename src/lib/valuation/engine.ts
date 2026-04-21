import { VALUATION_PRESETS, ValuationPreset } from "./presets";

export type ValuationRange = {
  points: number;
  profile: { cashOutCpp: number; travelCpp: number; transferCpp: number };
  breakdown: {
    preset: ValuationPreset;
    cppUsed: number;
    dollarValue: number;
  }[];
  low: number;
  mid: number;
  high: number;
};

export function computeValuation(
  points: number,
  profile?: Partial<{
    cashOutCpp: number;
    travelCpp: number;
    transferCpp: number;
  }>,
): ValuationRange {
  const cashOutCpp = profile?.cashOutCpp ?? VALUATION_PRESETS.cashOut.cpp;
  const travelCpp = profile?.travelCpp ?? VALUATION_PRESETS.travel.cpp;
  const transferCpp = profile?.transferCpp ?? VALUATION_PRESETS.transfer.cpp;
  const breakdown = [
    {
      preset: VALUATION_PRESETS.cashOut,
      cppUsed: cashOutCpp,
      dollarValue: round2(points * cashOutCpp),
    },
    {
      preset: VALUATION_PRESETS.travel,
      cppUsed: travelCpp,
      dollarValue: round2(points * travelCpp),
    },
    {
      preset: VALUATION_PRESETS.transfer,
      cppUsed: transferCpp,
      dollarValue: round2(points * transferCpp),
    },
  ];
  const values = breakdown.map((b) => b.dollarValue);
  return {
    points,
    profile: { cashOutCpp, travelCpp, transferCpp },
    breakdown,
    low: Math.min(...values),
    mid: breakdown[1].dollarValue,
    high: Math.max(...values),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
