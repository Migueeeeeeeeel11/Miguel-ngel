
export interface AnalysisResult {
  descriptiveStats: Record<string, DescriptiveStat>;
  regression: RegressionResult;
  predictions: { actual: number; predicted: number;[key: string]: number }[];
  geminiAnalysis: string;
}

export interface DescriptiveStat {
  mean: number;
  median: number;
  min: number;
  max: number;
  stdDev: number;
  count: number;
}

export interface RegressionResult {
  equation: string;
  rSquared: number;
  coefficients: number[];
  dependentVar: string;
  independentVars: string[];
}

export type ParsedData = Record<string, string | number>[];
