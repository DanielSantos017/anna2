import * as xlsx from 'xlsx';
import { PCA } from 'ml-pca';
import fs from 'fs';
import path from 'path';

export interface Respondent {
  id: number;
  age: string;
  gender: string;
  education: string;
  income: string;
  scores: number[];
  factors?: number[];
}

export interface PCAData {
  loadings: number[][]; // [variableIndex][factorIndex]
  explainedVariance: number[];
  variables: string[];
  respondents: Respondent[];
  allGenders: string[];
  allIncomes: string[];
}

export function loadAndAnalyzeData(numFactors: number = 3, genderFilter: string = 'All', incomeFilter: string = 'All'): PCAData {
  const filePath = path.join(process.cwd(), 'Formulario_respostas_120.xlsx');
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  
  const rawData: any[] = xlsx.utils.sheet_to_json(sheet, { defval: null });
  
  const respondents: Respondent[] = [];
  const matrix: number[][] = [];
  
  // Find Likert scale keys (they usually start with a number from 6 to 20 or contain 'SHEIN')
  const keys = Object.keys(rawData[0] || {});
  
  const likertKeys = keys.filter(k => {
    const match = k.match(/^(\d+)\./);
    if (match) {
      const num = parseInt(match[1]);
      return num >= 6 && num <= 20;
    }
    return false;
  });

  const ageKey = keys.find(k => k.includes('idade')) || '';
  const genderKey = keys.find(k => k.includes('gênero') || k.includes('genero')) || '';
  const eduKey = keys.find(k => k.includes('escolaridade')) || '';
  const incomeKey = keys.find(k => k.includes('renda')) || '';

  const allGendersSet = new Set<string>();
  const allIncomesSet = new Set<string>();

  rawData.forEach((row, idx) => {
    const rowScores: number[] = [];
    let validRow = true;
    
    const rGender = row[genderKey] || 'N/A';
    const rIncome = row[incomeKey] || 'N/A';
    
    allGendersSet.add(rGender);
    allIncomesSet.add(rIncome);

    if (genderFilter !== 'All' && String(rGender) !== genderFilter) validRow = false;
    if (incomeFilter !== 'All' && String(rIncome) !== incomeFilter) validRow = false;

    for (const key of likertKeys) {
      let val = row[key];
      if (typeof val === 'string') {
        val = parseFloat(val);
      }
      if (typeof val !== 'number' || isNaN(val)) {
        validRow = false;
        break;
      }
      rowScores.push(val);
    }

    if (validRow) {
      matrix.push(rowScores);
      respondents.push({
        id: idx + 1,
        age: row[ageKey] || 'N/A',
        gender: String(rGender),
        education: row[eduKey] || 'N/A',
        income: String(rIncome),
        scores: rowScores
      });
    }
  });

  // Run PCA only if we have data
  if (matrix.length === 0) {
    return {
      loadings: [],
      explainedVariance: [],
      variables: likertKeys.map(k => k.replace(/^\d+\.\s*/, '')),
      respondents: [],
      allGenders: Array.from(allGendersSet),
      allIncomes: Array.from(allIncomesSet)
    };
  }

  // Run PCA
  const pca = new PCA(matrix, { scale: true, center: true });
  
  // Extract specified number of factors
  const ev = pca.getExplainedVariance();
  const expVar = Array.from(ev).slice(0, numFactors);
  
  const loadingsMatrix = pca.getLoadings();
  const loadings = loadingsMatrix.to2DArray().map(row => row.slice(0, numFactors));

  // Compute factor scores for each respondent
  const scoresMatrix = pca.predict(matrix);
  const factorScores = scoresMatrix.to2DArray();
  
  respondents.forEach((r, i) => {
    r.factors = factorScores[i].slice(0, numFactors);
  });

  return {
    loadings,
    explainedVariance: expVar,
    variables: likertKeys.map(k => k.replace(/^\d+\.\s*/, '')),
    respondents,
    allGenders: Array.from(allGendersSet),
    allIncomes: Array.from(allIncomesSet)
  };
}
