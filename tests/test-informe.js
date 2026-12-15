// Cifras que deben coincidir con informe/Informe_Encuesta_Estudiantes_2026_UNW.pdf.
// Uso: node tests/test-informe.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const raiz = path.resolve(__dirname, '..');
const XLSX = require(path.join(raiz, 'js/vendor/xlsx.full.min.js'));
const ctx = { console, XLSX }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['dataLoader', 'calculations']) vm.runInContext(fs.readFileSync(path.join(raiz, `js/${f}.js`), 'utf8'), ctx);
vm.runInContext('window.C = Calculations; window.DL = DataLoader;', ctx);
const { C, DL } = ctx;

const csv = fs.readFileSync(path.join(raiz, 'data/encuesta_alumnos.csv'), 'utf8');
const libro = XLSX.read(csv, { type: 'string', raw: true, FS: ';' });
const datos = DL.sanitizeNullBytes(XLSX.utils.sheet_to_json(libro.Sheets[libro.SheetNames[0]]));
const red = x => Math.round(x);
const es = (real, esperado, que) => assert.strictEqual(real, esperado, `${que}: ${real} (esperado ${esperado})`);

const s = C.getStats(datos), ocup = C.getRespuestasTrabajadores(datos), desoc = C.getRespuestasPeaDesocupados(datos);
es(s.tasaEmpleabilidad.toFixed(1), '76.8', 'empleabilidad');
es(s.tasaActividadRemunerada.toFixed(1), '51.6', 'actividad remunerada');
es(C.conRespuesta(ocup, 'ajuste_horario').length, 2984, 'base de ajuste de horario');
es(C.conRespuesta(ocup, 'primera_experiencia').length, 2984, 'base de primera experiencia');
es(C.conRespuesta(desoc, 'intencion_busqueda').length, 1294, 'base de intención de búsqueda');
const ciclo = Object.fromEntries(C.getEmpleabilidadPorCiclo(datos).map(c => [c.ciclo, red(c.tasaEmpleabilidad)]));
es(ciclo[3], 71, 'ciclo 3'); es(ciclo[6], 85, 'ciclo 6');
es(red(C.getEmpleabilidadPorCarrera(datos).find(c => c.carrera === 'Odontología').tasaEmpleabilidad), 67, 'Odontología');
const bolsa = C.getServiciosWienerMatrix(datos)[0];
es(bolsa.uso, 323, 'uso de la Bolsa Laboral'); es(red(bolsa.pctUso), 4, '% uso de la Bolsa Laboral');
console.log('✅ test-informe OK');
