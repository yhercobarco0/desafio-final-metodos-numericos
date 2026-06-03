// math.js - Librería de Métodos Numéricos

const MathLib = {
    // ==========================================
    // MÓDULO 1: Sistemas de Ecuaciones Lineales
    // ==========================================
    
    // Eliminación Gaussiana simple para resolver Ax = b directamente (usado en LU y M6)
    solveGauss: function(A, b) {
        let n = A.length;
        let M = [];
        for (let i=0; i<n; i++) M.push([...A[i], b[i]]);
        
        for (let i=0; i<n; i++) {
            // Pivoteo
            let maxEl = Math.abs(M[i][i]), maxRow = i;
            for (let k=i+1; k<n; k++) {
                if (Math.abs(M[k][i]) > maxEl) { maxEl = Math.abs(M[k][i]); maxRow = k; }
            }
            let tmp = M[maxRow]; M[maxRow] = M[i]; M[i] = tmp;
            
            for (let k=i+1; k<n; k++) {
                let c = -M[k][i]/M[i][i];
                for (let j=i; j<n+1; j++) {
                    if (i===j) M[k][j] = 0; else M[k][j] += c * M[i][j];
                }
            }
        }
        let x = new Array(n).fill(0);
        for (let i=n-1; i>-1; i--) {
            x[i] = M[i][n] / M[i][i];
            for (let k=i-1; k>-1; k--) M[k][n] -= M[k][i] * x[i];
        }
        return x;
    },

    Jacobi: function(A, b, tol, maxIter) {
        let n = A.length;
        let x = new Array(n).fill(0);
        let iter = 0;
        let error = tol + 1;
        let history = [];

        while (error > tol && iter < maxIter) {
            let xNew = new Array(n).fill(0);
            for (let i = 0; i < n; i++) {
                let sum = 0;
                for (let j = 0; j < n; j++) {
                    if (j !== i) sum += A[i][j] * x[j];
                }
                xNew[i] = (b[i] - sum) / A[i][i];
            }
            error = 0;
            for (let i = 0; i < n; i++) error = Math.max(error, Math.abs(xNew[i] - x[i]));
            x = [...xNew];
            history.push({ iter: iter+1, x: [...x], error: error });
            iter++;
        }
        return { x: x, history: history };
    },

    GaussSeidel: function(A, b, tol, maxIter) {
        let n = A.length;
        let x = new Array(n).fill(0);
        let iter = 0;
        let error = tol + 1;
        let history = [];

        while (error > tol && iter < maxIter) {
            let xOld = [...x];
            for (let i = 0; i < n; i++) {
                let sum = 0;
                for (let j = 0; j < n; j++) {
                    if (j !== i) sum += A[i][j] * x[j]; // usa valores actualizados
                }
                x[i] = (b[i] - sum) / A[i][i];
            }
            error = 0;
            for (let i = 0; i < n; i++) error = Math.max(error, Math.abs(x[i] - xOld[i]));
            history.push({ iter: iter+1, x: [...x], error: error });
            iter++;
        }
        return { x: x, history: history };
    },

    SOR: function(A, b, w, tol, maxIter) {
        let n = A.length;
        let x = new Array(n).fill(0);
        let iter = 0;
        let error = tol + 1;
        let history = [];

        while (error > tol && iter < maxIter) {
            let xOld = [...x];
            for (let i = 0; i < n; i++) {
                let sum = 0;
                for (let j = 0; j < n; j++) {
                    if (j !== i) sum += A[i][j] * x[j];
                }
                x[i] = (1 - w) * xOld[i] + (w / A[i][i]) * (b[i] - sum);
            }
            error = 0;
            for (let i = 0; i < n; i++) error = Math.max(error, Math.abs(x[i] - xOld[i]));
            history.push({ iter: iter+1, x: [...x], error: error });
            iter++;
        }
        return { x: x, history: history };
    },

    // ==========================================
    // MÓDULO 2: Ecuaciones Diferenciales Ordinarias (EDO)
    // ==========================================
    Euler: function(f, y0, t0, tf, h) {
        let t = [t0], y = [y0];
        let n = Math.ceil((tf - t0) / h);
        for(let i=0; i<n; i++) {
            let ti = t[i], yi = y[i];
            y.push(yi + h * f(ti, yi));
            t.push(ti + h);
            if(y[y.length-1] <= 0) break; // Para cuando se vacía el tanque
        }
        return {t, y};
    },

    Heun: function(f, y0, t0, tf, h) {
        let t = [t0], y = [y0];
        let n = Math.ceil((tf - t0) / h);
        for(let i=0; i<n; i++) {
            let ti = t[i], yi = y[i];
            let k1 = f(ti, yi);
            let k2 = f(ti + h, yi + h * k1);
            y.push(yi + (h/2)*(k1 + k2));
            t.push(ti + h);
            if(y[y.length-1] <= 0) break;
        }
        return {t, y};
    },

    RK4: function(f, y0, t0, tf, h) {
        let t = [t0], y = [y0];
        let n = Math.ceil((tf - t0) / h);
        for(let i=0; i<n; i++) {
            let ti = t[i], yi = y[i];
            let k1 = f(ti, yi);
            let k2 = f(ti + h/2, yi + h*k1/2);
            let k3 = f(ti + h/2, yi + h*k2/2);
            let k4 = f(ti + h, yi + h*k3);
            y.push(yi + (h/6)*(k1 + 2*k2 + 2*k3 + k4));
            t.push(ti + h);
            if(y[y.length-1] <= 0) break;
        }
        return {t, y};
    },

    // ==========================================
    // MÓDULO 3: Interpolación
    // ==========================================
    Lagrange: function(xData, yData, x) {
        let sum = 0;
        for (let i=0; i<xData.length; i++) {
            let prod = yData[i];
            for (let j=0; j<xData.length; j++) {
                if (i !== j) prod *= (x - xData[j]) / (xData[i] - xData[j]);
            }
            sum += prod;
        }
        return sum;
    },

    // ==========================================
    // MÓDULO 4: Integración Numérica
    // ==========================================
    Trapecio: function(fData, xData) {
        let sum = 0;
        for (let i=1; i<xData.length; i++) {
            sum += (xData[i]-xData[i-1]) * (fData[i-1] + fData[i]) / 2;
        }
        return sum;
    },
    Simpson13: function(fData, xData) {
        let h = (xData[xData.length-1] - xData[0]) / (xData.length-1);
        let sum = fData[0] + fData[fData.length-1];
        for(let i=1; i<fData.length-1; i++) {
            sum += i%2 === 0 ? 2*fData[i] : 4*fData[i];
        }
        return (h/3) * sum;
    },
    Simpson38: function(fData, xData) {
        let h = (xData[xData.length-1] - xData[0]) / (xData.length-1);
        let sum = fData[0] + fData[fData.length-1];
        for(let i=1; i<fData.length-1; i++) {
            sum += i%3 === 0 ? 2*fData[i] : 3*fData[i];
        }
        return (3*h/8) * sum;
    },

    // ==========================================
    // MÓDULO 5: Raíces de Ecuaciones
    // ==========================================
    Biseccion: function(f, a, b, tol, maxIter) {
        let history = [];
        if (f(a) * f(b) >= 0) return { root: null, history, error: "f(a) y f(b) deben tener signos opuestos" };
        let iter = 0, c = a;
        while ((b-a)/2 > tol && iter < maxIter) {
            c = (a+b)/2;
            let err = (b-a)/2;
            history.push({ iter: iter+1, x: c, fx: f(c), error: err });
            if (f(c) === 0) break;
            else if (f(a)*f(c) < 0) b = c;
            else a = c;
            iter++;
        }
        return { root: c, history };
    },

    NewtonRaphson: function(f, df, x0, tol, maxIter) {
        let history = [];
        let x = x0;
        let iter = 0;
        let error = tol + 1;
        while (error > tol && iter < maxIter) {
            let fx = f(x);
            let dx = fx / df(x);
            let xNew = x - dx;
            error = Math.abs(xNew - x);
            history.push({ iter: iter+1, x: xNew, fx: f(xNew), error: error });
            x = xNew;
            iter++;
        }
        return { root: x, history };
    },

    Secante: function(f, x0, x1, tol, maxIter) {
        let history = [];
        let iter = 0;
        let error = tol + 1;
        while (error > tol && iter < maxIter) {
            let xNew = x1 - f(x1) * ((x1 - x0) / (f(x1) - f(x0)));
            error = Math.abs(xNew - x1);
            history.push({ iter: iter+1, x: xNew, fx: f(xNew), error: error });
            x0 = x1;
            x1 = xNew;
            iter++;
        }
        return { root: x1, history };
    },

    // ==========================================
    // MÓDULO 6: Sistemas Mal Condicionados
    // ==========================================
    NormaInf: function(A) {
        let max = 0;
        for(let i=0; i<A.length; i++){
            let sum = 0;
            for(let j=0; j<A[i].length; j++) sum += Math.abs(A[i][j]);
            if(sum > max) max = sum;
        }
        return max;
    },
    Inversa2x2: function(A) {
        let det = A[0][0]*A[1][1] - A[0][1]*A[1][0];
        return [
            [A[1][1]/det, -A[0][1]/det],
            [-A[1][0]/det, A[0][0]/det]
        ];
    },

    // ==========================================
    // MÓDULO 7: Sistemas EDO (Dinámica Social)
    // ==========================================
    RK4System: function(fArr, y0Arr, t0, tf, h) {
        let n = Math.ceil((tf - t0) / h);
        let t = [t0];
        let y = [y0Arr]; // Array of arrays

        for (let i = 0; i < n; i++) {
            let ti = t[i];
            let yi = y[i];

            let k1 = fArr.map(f => f(ti, yi));
            let yi_k1 = yi.map((val, j) => val + (h/2)*k1[j]);
            
            let k2 = fArr.map(f => f(ti + h/2, yi_k1));
            let yi_k2 = yi.map((val, j) => val + (h/2)*k2[j]);
            
            let k3 = fArr.map(f => f(ti + h/2, yi_k2));
            let yi_k3 = yi.map((val, j) => val + h*k3[j]);
            
            let k4 = fArr.map(f => f(ti + h, yi_k3));

            let y_next = yi.map((val, j) => val + (h/6)*(k1[j] + 2*k2[j] + 2*k3[j] + k4[j]));
            y.push(y_next);
            t.push(ti + h);
        }
        return {t, y};
    }
};
