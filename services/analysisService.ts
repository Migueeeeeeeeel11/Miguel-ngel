import { ParsedData, DescriptiveStat, RegressionResult } from '../types';

// TypeScript declarations for libraries loaded via CDN
declare const XLSX: any;
declare const ss: any;

export const parseFile = (file: File): Promise<{ data: ParsedData, headers: string[] }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const content = e.target?.result;
        if (!content) {
            reject(new Error("File content is empty."));
            return;
        }

        let data: ParsedData;
        let headers: string[];

        if (file.name.endsWith('.xlsx')) {
          const workbook = XLSX.read(content, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          if (!Array.isArray(jsonData) || jsonData.length < 2) {
            reject(new Error("Excel file must have a header row and at least one data row."));
            return;
          }
          headers = jsonData[0] as string[];
          data = (jsonData.slice(1) as any[][]).map(row => {
            const rowObject: Record<string, string | number> = {};
            headers.forEach((header, index) => {
              const value = row[index];
              rowObject[header] = isNaN(Number(value)) ? value : Number(value);
            });
            return rowObject;
          });

        } else { // Handle CSV and TXT
          const text = content as string;
          const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
           if (lines.length < 2) {
            reject(new Error("File must have a header row and at least one data row."));
            return;
          }
          headers = lines[0].split(/[,\t]/).map(h => h.trim());
          data = lines.slice(1).map(line => {
            const values = line.split(/[,\t]/);
            const rowObject: Record<string, string | number> = {};
            headers.forEach((header, index) => {
              const value = values[index] ? values[index].trim() : '';
              rowObject[header] = isNaN(Number(value)) ? value : Number(value);
            });
            return rowObject;
          });
        }
        resolve({ data, headers });
      } catch (error) {
        reject(new Error("Failed to parse file. Please ensure it is a valid .xlsx, .csv, or .txt file."));
      }
    };
    reader.onerror = () => reject(new Error('Error reading file.'));
    
    if (file.name.endsWith('.xlsx')) {
      reader.readAsBinaryString(file);
    } else {
      reader.readAsText(file);
    }
  });
};


export const calculateDescriptiveStats = (data: ParsedData, headers: string[]): Record<string, DescriptiveStat> => {
  const stats: Record<string, DescriptiveStat> = {};
  headers.forEach(header => {
    const columnData = data.map(row => row[header]).filter(val => typeof val === 'number') as number[];
    if (columnData.length > 0) {
      stats[header] = {
        mean: ss.mean(columnData),
        median: ss.median(columnData),
        min: ss.min(columnData),
        max: ss.max(columnData),
        stdDev: ss.standardDeviation(columnData),
        count: columnData.length,
      };
    }
  });
  return stats;
};

export const calculateRegression = (
    data: ParsedData, 
    dependentVar: string, 
    independentVars: string[]
): { regression: RegressionResult, predictions: { actual: number, predicted: number, [key: string]: number }[] } => {
    
    const regressionData = data.map(row => {
        const independentValues = independentVars.map(v => row[v] as number);
        const dependentValue = row[dependentVar] as number;
        return [...independentValues, dependentValue];
    }).filter(row => row.every(val => typeof val === 'number' && isFinite(val)));

    if (regressionData.length < independentVars.length + 2) {
        throw new Error("Not enough valid data points to perform regression analysis.");
    }

    const model = ss.linearRegression(regressionData);
    const regressionLine = ss.linearRegressionLine(model);

    // FIX: simple-statistics returns `m` as a number for a single independent variable,
    // and an array for multiple. This normalizes `coefficients` to always be an array.
    const coefficients = Array.isArray(model.m) ? model.m : [model.m];
    const intercept = model.b;

    let equation = `${dependentVar} = ${intercept.toFixed(2)}`;
    independentVars.forEach((v, i) => {
        const coeff = coefficients[i]
        equation += ` ${coeff >= 0 ? '+' : '-'} ${Math.abs(coeff).toFixed(2)} * ${v}`;
    });

    const predictions = data.map(row => {
        const independentValues = independentVars.map(v => row[v] as number);

        // FIX: The regressionLine function expects a number for a single variable model
        // and an array for a multiple variable model. This handles both cases.
        const predictor = independentVars.length === 1 ? independentValues[0] : independentValues;
        const predicted = regressionLine(predictor);
        const actual = row[dependentVar] as number;
        
        const rowData: {[key: string]: number} = {};
        independentVars.forEach(v => {
            rowData[v] = row[v] as number;
        })

        return { actual, predicted, ...rowData };
    });

    const rSquared = ss.rSquared(regressionData, regressionLine);

    return {
        regression: {
            equation,
            rSquared,
            coefficients: [...coefficients, intercept],
            dependentVar,
            independentVars
        },
        predictions
    };
};