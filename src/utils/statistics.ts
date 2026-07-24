import { Matrix, SingularValueDecomposition, inverse, determinant } from 'ml-matrix';

// Pearson Correlation between two arrays
function pearson(x: number[], y: number[]): number {
  const n = x.length;
  let sumX = 0, sumY = 0, sumX2 = 0, sumY2 = 0, sumXY = 0;
  for (let i = 0; i < n; i++) {
    sumX += x[i];
    sumY += y[i];
    sumX2 += x[i] ** 2;
    sumY2 += y[i] ** 2;
    sumXY += x[i] * y[i];
  }
  const numerator = (n * sumXY) - (sumX * sumY);
  const denominator = Math.sqrt((n * sumX2 - sumX ** 2) * (n * sumY2 - sumY ** 2));
  return denominator === 0 ? 0 : numerator / denominator;
}

// Compute Correlation Matrix
export function computeCorrelationMatrix(dataMatrix: number[][]): Matrix {
  const n = dataMatrix.length;
  if (n === 0) return new Matrix(0, 0);
  const p = dataMatrix[0].length;
  
  // Extract columns
  const cols = Array.from({ length: p }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < p; j++) {
      cols[j][i] = dataMatrix[i][j];
    }
  }

  const R = new Matrix(p, p);
  for (let i = 0; i < p; i++) {
    for (let j = i; j < p; j++) {
      const r = pearson(Array.from(cols[i]), Array.from(cols[j]));
      R.set(i, j, r);
      R.set(j, i, r);
    }
  }
  return R;
}

// Compute KMO
export function computeKMO(R: Matrix): number {
  try {
    const p = R.rows;
    // Inverse of Correlation Matrix gives Precision Matrix
    const Q = inverse(R);
    
    let sumR2 = 0;
    let sumPR2 = 0;

    for (let i = 0; i < p; i++) {
      for (let j = 0; j < p; j++) {
        if (i !== j) {
          // Pearson Correlation Squared
          sumR2 += R.get(i, j) ** 2;
          
          // Partial Correlation
          const q_ii = Q.get(i, i);
          const q_jj = Q.get(j, j);
          let pr = -Q.get(i, j) / Math.sqrt(q_ii * q_jj);
          if (isNaN(pr)) pr = 0;
          sumPR2 += pr ** 2;
        }
      }
    }
    
    if (sumR2 + sumPR2 === 0) return 0;
    return sumR2 / (sumR2 + sumPR2);
  } catch (e) {
    console.error("KMO error:", e);
    return 0; // Fallback if inverse fails (e.g. singular matrix)
  }
}

// Error function approximation
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1.0 / (1.0 + 0.3275911 * x);
  const y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return sign * y;
}

// Chi-Square CDF approximation for p-value
function chiSquarePValue(chiSq: number, df: number): number {
  if (chiSq < 0 || df < 1) return 1.0;
  const z = (Math.pow(chiSq / df, 1/3) - (1 - 2/(9*df))) / Math.sqrt(2/(9*df));
  const zcdf = 0.5 * (1 + erf(z / Math.sqrt(2)));
  return 1 - zcdf;
}

export function computeBartlett(R: Matrix, n: number) {
  try {
    const p = R.rows;
    // For determinant, we can use LU decomposition, but ml-matrix provides determinant?
    // ml-matrix det is `R.det()` or `determinant(R)`? Wait, ml-matrix object has `.det()`
    let det = determinant(R);
    if (det <= 0) det = 1e-10; // Prevent log(0) or negative
    
    const chiSq = - (n - 1 - (2 * p + 5) / 6) * Math.log(det);
    const df = (p * (p - 1)) / 2;
    
    return {
      chiSq,
      df,
      pValue: chiSquarePValue(chiSq, df)
    };
  } catch (e) {
    console.error("Bartlett error:", e);
    return { chiSq: 0, df: 0, pValue: 1 };
  }
}

// Varimax Rotation (Kaiser orthogonal rotation)
export function varimaxRotation(loadings: number[][], maxIters = 1000, tol = 1e-5): number[][] {
  try {
    if (!loadings || loadings.length === 0 || loadings[0].length === 0) return [];
    
    let L = new Matrix(loadings);
    const p = L.rows;
    const k = L.columns;
    
    let T = Matrix.eye(k);
    for (let i = 0; i < maxIters; i++) {
      const L_rot = L.mmul(T);
      
      const L_sq = new Matrix(p, k);
      for(let r=0; r<p; r++) {
        for(let c=0; c<k; c++) {
          L_sq.set(r, c, L_rot.get(r,c) ** 2);
        }
      }
      
      const colMeans = [];
      for(let c=0; c<k; c++) {
        let sum = 0;
        for(let r=0; r<p; r++) sum += L_sq.get(r,c);
        colMeans.push(sum / p);
      }
      
      const M = new Matrix(p, k);
      for(let r=0; r<p; r++) {
        for(let c=0; c<k; c++) {
          M.set(r, c, (L_rot.get(r,c) ** 3) - (L_rot.get(r,c) * colMeans[c]));
        }
      }
      
      const B = L.transpose().mmul(M);
      const svd = new SingularValueDecomposition(B);
      // Wait, in SVD, B = U * S * V^T. T_new = U * V^T
      // ml-matrix SVD has .leftSingularVectors (U) and .rightSingularVectors (V)
      const U = svd.leftSingularVectors;
      const V = svd.rightSingularVectors; // This is V, so we need U * V^T
      const T_new = U.mmul(V.transpose());
      
      const diff = T_new.clone().sub(T);
      let maxDiff = 0;
      for(let r=0; r<k; r++) {
        for(let c=0; c<k; c++) {
          maxDiff = Math.max(maxDiff, Math.abs(diff.get(r,c)));
        }
      }
      
      T = T_new;
      if (maxDiff < tol) break;
    }
    
    return L.mmul(T).to2DArray();
  } catch (e) {
    console.error("Varimax error:", e);
    return loadings; // Fallback to unrotated if it fails
  }
}
