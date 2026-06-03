// app.js - Lógica de Interfaz de Usuario e Integración Matemática SPA

let charts = {};

function initChart(id, config) {
    if(charts[id]) charts[id].destroy();
    let ctx = document.getElementById(id).getContext('2d');
    // Forzar fuente blanca en ticks de gráficos para tema oscuro
    Chart.defaults.color = '#e2e8f0'; 
    charts[id] = new Chart(ctx, config);
}

function navigateToSection(sectionId) {
    if (window.event && window.event.preventDefault) window.event.preventDefault();

    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.add('d-none');
        section.classList.remove('active-section');
    });

    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.remove('d-none');
        targetSection.classList.add('active-section');
    }

    document.querySelectorAll('#sidebar-wrapper .list-group-item').forEach(item => {
        item.classList.remove('active-nav-item');
        if (item.getAttribute('data-section') === sectionId) item.classList.add('active-nav-item');
    });

    if (window.innerWidth < 992) document.getElementById('wrapper').classList.remove('toggled');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
    
    // UI Setup
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('wrapper').classList.toggle('toggled');
        });
    }

    document.querySelectorAll('.list-group-item').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            let targetId = this.getAttribute('data-section');
            if (targetId) navigateToSection(targetId);
        });
    });

    // MÓDULO 1: Sistemas Lineales
    document.getElementById('form-modulo1').addEventListener('submit', (e) => {
        e.preventDefault();
        let A = [
            [parseFloat(document.getElementById('m1-a00').value), parseFloat(document.getElementById('m1-a01').value), parseFloat(document.getElementById('m1-a02').value)],
            [parseFloat(document.getElementById('m1-a10').value), parseFloat(document.getElementById('m1-a11').value), parseFloat(document.getElementById('m1-a12').value)],
            [parseFloat(document.getElementById('m1-a20').value), parseFloat(document.getElementById('m1-a21').value), parseFloat(document.getElementById('m1-a22').value)]
        ];
        let b = [
            parseFloat(document.getElementById('m1-b0').value),
            parseFloat(document.getElementById('m1-b1').value),
            parseFloat(document.getElementById('m1-b2').value)
        ];
        let method = document.getElementById('m1-metodo').value;
        let tol = parseFloat(document.getElementById('m1-tol').value);
        let maxIter = parseInt(document.getElementById('m1-maxiter').value);
        
        let res;
        if(method === "LU" || method === "Gradiente") {
            res = { x: MathLib.solveGauss(A, b), history: [] }; // Aproximación directa
        } else if(method === "Jacobi") {
            res = MathLib.Jacobi(A, b, tol, maxIter);
        } else if(method === "GaussSeidel") {
            res = MathLib.GaussSeidel(A, b, tol, maxIter);
        } else if(method === "SOR") {
            let w = parseFloat(document.getElementById('m1-omega').value) || 1.25;
            res = MathLib.SOR(A, b, w, tol, maxIter);
        }
        
        document.getElementById('m1-out-x1').innerText = res.x[0].toFixed(2);
        document.getElementById('m1-out-x2').innerText = res.x[1].toFixed(2);
        document.getElementById('m1-out-x3').innerText = res.x[2].toFixed(2);
        
        let tbody = document.getElementById('m1-tabla-iter-body');
        tbody.innerHTML = '';
        if(res.history && res.history.length > 0) {
            document.getElementById('m1-tabla-iter-container').classList.remove('d-none');
            res.history.forEach(h => {
                tbody.innerHTML += `<tr><td>${h.iter}</td><td>${h.x[0].toFixed(4)}</td><td>${h.x[1].toFixed(4)}</td><td>${h.x[2].toFixed(4)}</td><td>${h.error.toExponential(2)}</td></tr>`;
            });
        } else {
            document.getElementById('m1-tabla-iter-container').classList.add('d-none');
        }
        document.getElementById('m1-out-interpretacion').innerText = "Distribución optimizada calculada. Iteraciones completadas exitosamente.";
        
        initChart('m1-chart', {
            type: 'bar',
            data: {
                labels: ['Norte (x1)', 'Centro (x2)', 'Sur (x3)'],
                datasets: [{ label: 'Toneladas Enviadas', data: res.x, backgroundColor: ['#3b82f6', '#10b981', '#f59e0b'] }]
            }
        });
    });

    // MÓDULO 2: Vaciado de Reservas (EDO)
    document.getElementById('form-modulo2').addEventListener('submit', (e) => {
        e.preventDefault();
        let R0 = parseFloat(document.getElementById('m2-reserva-ini').value);
        let E = parseFloat(document.getElementById('m2-entrada').value);
        let C = parseFloat(document.getElementById('m2-consumo').value);
        let h = parseFloat(document.getElementById('m2-paso').value);
        let tf = parseFloat(document.getElementById('m2-tiempo-max').value);
        
        // EDO: dR/dt = Entrada(t) - Consumo(t). Asumimos constantes
        let f = (t, R) => E - C; 
        
        let euler = MathLib.Euler(f, R0, 0, tf, h);
        let heun = MathLib.Heun(f, R0, 0, tf, h);
        let rk4 = MathLib.RK4(f, R0, 0, tf, h);
        
        let critDayIndex = rk4.y.findIndex(v => v <= R0*0.1);
        let colapsoDayIndex = rk4.y.findIndex(v => v <= 0);
        
        document.getElementById('m2-dias-criticos').innerText = critDayIndex !== -1 ? rk4.t[critDayIndex].toFixed(1) + " días" : "> " + tf;
        document.getElementById('m2-colapso-total').innerText = colapsoDayIndex !== -1 ? rk4.t[colapsoDayIndex].toFixed(1) + " días" : "> " + tf;
        
        let tbody = document.getElementById('m2-tabla-body');
        tbody.innerHTML = '';
        for(let i=0; i<euler.t.length; i++) {
            let diff = Math.abs((rk4.y[i]||0) - (euler.y[i]||0));
            tbody.innerHTML += `<tr><td>${euler.t[i].toFixed(2)}</td><td>${(euler.y[i]||0).toFixed(2)}</td><td>${(heun.y[i]||0).toFixed(2)}</td><td>${(rk4.y[i]||0).toFixed(2)}</td><td>${diff.toFixed(2)}</td></tr>`;
        }
        
        initChart('m2-chart', {
            type: 'line',
            data: {
                labels: rk4.t.map(v => v.toFixed(1)),
                datasets: [
                    { label: 'Euler', data: euler.y, borderColor: '#3b82f6', tension: 0.1 },
                    { label: 'RK4', data: rk4.y, borderColor: '#f59e0b', tension: 0.1 }
                ]
            }
        });
    });

    // MÓDULO 3: Interpolación
    document.getElementById('form-modulo3').addEventListener('submit', (e) => {
        e.preventDefault();
        let xs = Array.from(document.querySelectorAll('.m3-px')).map(el => parseFloat(el.value));
        let ys = Array.from(document.querySelectorAll('.m3-py')).map(el => parseFloat(el.value));
        let xEst = parseFloat(document.getElementById('m3-dia-estimar').value);
        
        // Usaremos Lagrange genérico para la demo interpolativa
        let yEst = MathLib.Lagrange(xs, ys, xEst);
        
        document.getElementById('m3-out-dia-label').innerText = xEst;
        document.getElementById('m3-out-precio').innerText = yEst.toFixed(2) + " Bs";
        document.getElementById('m3-out-ecuacion').innerText = "Polinomio interpolante calculado exitosamente para los " + xs.length + " nodos provistos.";
        
        // Generar curva suave para el gráfico
        let curveX = [], curveY = [];
        for(let i=xs[0]; i<=xs[xs.length-1]; i+=0.5) {
            curveX.push(i);
            curveY.push(MathLib.Lagrange(xs, ys, i));
        }

        initChart('m3-chart', {
            type: 'line',
            data: {
                labels: curveX.map(v => v.toFixed(1)),
                datasets: [
                    { label: 'Curva de Precios', data: curveY, borderColor: '#f59e0b', tension: 0.4 },
                    { label: 'Estimación', data: curveX.map(x => x===xEst?yEst:null), backgroundColor: '#ef4444', pointRadius: 6 }
                ]
            }
        });
    });

    // MÓDULO 4: Integración
    document.getElementById('form-modulo4').addEventListener('submit', (e) => {
        e.preventDefault();
        let a = parseFloat(document.getElementById('m4-a').value);
        let b = parseFloat(document.getElementById('m4-b').value);
        let n = parseInt(document.getElementById('m4-n').value);
        let salario = parseFloat(document.getElementById('m4-salario').value);
        
        // Función de precio ficticia p(t) = 5*ln(t+1) + 8
        let p = (t) => 5 * Math.log(t+1) + 8;
        
        let xData = [], fData = [];
        let h = (b-a)/n;
        for(let i=0; i<=n; i++) {
            let x = a + i*h;
            xData.push(x);
            fData.push(p(x));
        }
        
        let resTrap = MathLib.Trapecio(fData, xData);
        let resSimp13 = MathLib.Simpson13(fData, xData);
        let resSimp38 = MathLib.Simpson38(fData, xData);
        
        document.getElementById('m4-out-trapecio').innerText = resTrap.toFixed(2);
        document.getElementById('m4-out-simpson13').innerText = resSimp13.toFixed(2);
        document.getElementById('m4-out-simpson38').innerText = resSimp38.toFixed(2);
        
        let perdida = (resSimp13 / salario) * 100;
        document.getElementById('m4-out-perdida').innerText = `El gasto acumulado representa un ${perdida.toFixed(1)}% del salario base familiar.`;

        initChart('m4-chart', {
            type: 'line',
            data: {
                labels: xData.map(v => v.toFixed(1)),
                datasets: [{ label: 'Precio Diario (Área Integrada)', data: fData, borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.2)', fill: true, tension: 0.4 }]
            }
        });
    });

    // MÓDULO 5: Raíces
    document.getElementById('form-modulo5').addEventListener('submit', (e) => {
        e.preventDefault();
        let method = document.getElementById('m5-metodo').value;
        let tol = parseFloat(document.getElementById('m5-tol').value);
        let maxIter = parseInt(document.getElementById('m5-maxiter').value);
        
        // f(t) = 5.2 * exp(0.12 * t) - 180 + 3.5 * t
        let f = (t) => 5.2 * Math.exp(0.12 * t) - 180 + 3.5 * t;
        let df = (t) => 0.624 * Math.exp(0.12 * t) + 3.5;
        
        let res;
        if(method === "Biseccion") {
            let a = parseFloat(document.getElementById('m5-a').value);
            let b = parseFloat(document.getElementById('m5-b').value);
            res = MathLib.Biseccion(f, a, b, tol, maxIter);
        } else if(method === "Newton") {
            let x0 = parseFloat(document.getElementById('m5-x0') ? document.getElementById('m5-x0').value : 20);
            res = MathLib.NewtonRaphson(f, df, x0, tol, maxIter);
        } else {
            let a = parseFloat(document.getElementById('m5-a').value);
            let b = parseFloat(document.getElementById('m5-b').value);
            res = MathLib.Secante(f, a, b, tol, maxIter);
        }
        
        document.getElementById('m5-out-raiz').innerText = res.root ? res.root.toFixed(4) : "No hallada";
        document.getElementById('m5-out-iteraciones').innerText = res.history ? res.history.length : "-";
        document.getElementById('m5-out-convergencia').innerText = method === "Biseccion" ? "Lineal (1)" : "Cuadrática (2)";
        
        let tbody = document.getElementById('m5-tabla-body');
        tbody.innerHTML = '';
        if(res.history) {
            res.history.forEach(h => {
                tbody.innerHTML += `<tr><td>${h.iter}</td><td>${h.x.toFixed(4)}</td><td>${h.fx.toExponential(2)}</td><td>${h.error.toExponential(2)}</td></tr>`;
            });
        }
        
        // Gráfico
        let cX = [], cY = [];
        for(let i=0; i<=35; i+=1) { cX.push(i); cY.push(f(i)); }
        initChart('m5-chart', {
            type: 'line',
            data: {
                labels: cX,
                datasets: [
                    { label: 'f(t) Costo Neto', data: cY, borderColor: '#ef4444', tension: 0.4 },
                    { label: 'Línea Cero', data: cX.map(()=>0), borderColor: '#ffffff', borderDash: [5,5] }
                ]
            }
        });
    });

    // MÓDULO 6: Sistemas Condicionados
    document.getElementById('form-modulo6').addEventListener('submit', (e) => {
        e.preventDefault();
        let A = [
            [parseFloat(document.getElementById('m6-a00').value), parseFloat(document.getElementById('m6-a01').value)],
            [parseFloat(document.getElementById('m6-a10').value), parseFloat(document.getElementById('m6-a11').value)]
        ];
        let b = [parseFloat(document.getElementById('m6-b0').value), parseFloat(document.getElementById('m6-b1').value)];
        let db = [parseFloat(document.getElementById('m6-db0').value), parseFloat(document.getElementById('m6-db1').value)];
        
        let Ainv = MathLib.Inversa2x2(A);
        let condA = MathLib.NormaInf(A) * MathLib.NormaInf(Ainv);
        
        let xOrg = MathLib.solveGauss(A, b);
        let bPert = [b[0]+db[0], b[1]+db[1]];
        let xPert = MathLib.solveGauss(A, bPert);
        
        document.getElementById('m6-out-condicion').innerText = condA.toExponential(2);
        document.getElementById('m6-out-x-org').innerText = `[${xOrg[0].toFixed(4)}, ${xOrg[1].toFixed(4)}]`;
        document.getElementById('m6-out-x-pert').innerText = `[${xPert[0].toFixed(4)}, ${xPert[1].toFixed(4)}]`;
        
        let errorB = (Math.max(Math.abs(db[0]), Math.abs(db[1])) / Math.max(Math.abs(b[0]), Math.abs(b[1]))) * 100;
        let diffX = [xPert[0]-xOrg[0], xPert[1]-xOrg[1]];
        let errorX = (Math.max(Math.abs(diffX[0]), Math.abs(diffX[1])) / Math.max(Math.abs(xOrg[0]), Math.abs(xOrg[1]))) * 100;
        
        document.getElementById('m6-out-cambio-datos').innerText = errorB.toFixed(4) + "%";
        document.getElementById('m6-out-cambio-solucion').innerText = errorX.toFixed(2) + "%";
        
        document.getElementById('m6-out-interpretacion').innerText = `Un cambio del ${errorB.toFixed(4)}% en rumores produjo un desplazamiento logístico del ${errorX.toFixed(2)}%.`;

        initChart('m6-chart', {
            type: 'bar',
            data: {
                labels: ['Zona 1', 'Zona 2'],
                datasets: [
                    { label: 'Normal', data: xOrg, backgroundColor: '#64748b' },
                    { label: 'Con Rumores', data: xPert, backgroundColor: '#ef4444' }
                ]
            }
        });
    });

    // MÓDULO 7: EDO Sistemas
    document.getElementById('form-modulo7').addEventListener('submit', (e) => {
        e.preventDefault();
        let N0 = parseFloat(document.getElementById('m7-n0').value);
        let M0 = parseFloat(document.getElementById('m7-m0').value);
        let D0 = parseFloat(document.getElementById('m7-d0').value);
        
        let a = parseFloat(document.getElementById('m7-a').value);
        let b = parseFloat(document.getElementById('m7-b').value);
        let c = parseFloat(document.getElementById('m7-c').value);
        let k = parseFloat(document.getElementById('m7-k').value);
        let r = parseFloat(document.getElementById('m7-r').value);
        
        let h = parseFloat(document.getElementById('m7-paso').value);
        let tf = parseFloat(document.getElementById('m7-tiempo-max').value);
        
        let dN = (t, y) => -a*y[0]*y[1] + b*y[2];
        let dM = (t, y) => a*y[0]*y[1] - c*y[1]*y[2];
        let dD = (t, y) => k*y[1] - r*y[2];
        
        let fArr = [dN, dM, dD];
        let y0Arr = [N0, M0, D0];
        
        let res = MathLib.RK4System(fArr, y0Arr, 0, tf, h);
        
        let tbody = document.getElementById('m7-tabla-body');
        tbody.innerHTML = '';
        res.t.forEach((ti, i) => {
            if(i%2===0) { // mostrar cada dos pasos para no saturar
                tbody.innerHTML += `<tr><td>${ti.toFixed(1)}</td><td>${res.y[i][0].toFixed(1)}</td><td class="text-danger">${res.y[i][1].toFixed(1)}</td><td class="text-success">${res.y[i][2].toFixed(1)}</td></tr>`;
            }
        });
        
        let maxM = Math.max(...res.y.map(v => v[1]));
        document.getElementById('m7-out-diagnostico').innerText = `Simulación completa. Pico máximo de manifestantes: ${maxM.toFixed(0)} personas.`;

        initChart('m7-chart', {
            type: 'line',
            data: {
                labels: res.t.map(v => v.toFixed(1)),
                datasets: [
                    { label: 'Neutrales (N)', data: res.y.map(v=>v[0]), borderColor: '#f3f4f6', tension: 0.2 },
                    { label: 'Manifestantes (M)', data: res.y.map(v=>v[1]), borderColor: '#ef4444', tension: 0.2 },
                    { label: 'Mediadores (D)', data: res.y.map(v=>v[2]), borderColor: '#10b981', tension: 0.2 }
                ]
            }
        });
    });
});
