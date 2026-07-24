'use server';
import { loadAndAnalyzeData } from '../utils/dataProcessor';

export async function getAnalysisData(numFactors: number = 3, genderFilter: string = 'All', incomeFilter: string = 'All') {
  try {
    const data = loadAndAnalyzeData(numFactors, genderFilter, incomeFilter);
    return data;
  } catch (error) {
    console.error('Failed to load and analyze data:', error);
    throw new Error('Failed to analyze data');
  }
}
