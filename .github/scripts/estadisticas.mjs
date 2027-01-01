// Lee Google Analytics y guarda el resumen en Firestore (informes/visitas). Sin dependencias.
// El repositorio es público y el registro de Actions también: acá no se imprimen ni la clave ni las cifras.
import { createSign } from 'node:crypto';

const PROPIEDAD = '508759023';
const PROYECTO = 'aloy-726';

function fallar(mensaje) { console.error('::error::' + mensaje); process.exit(1); }

let clave;
try { clave = JSON.parse(process.env.CLAVE_ESTADISTICAS || ''); } catch { /* se avisa abajo */ }
if (!clave?.client_email || !clave?.private_key) {
  fallar('Falta el secreto CLAVE_ESTADISTICAS, o no es el archivo JSON completo de la cuenta de servicio.');
}

async function pedir(paso, url, opciones) {
  const r = await fetch(url, { ...opciones, signal: AbortSignal.timeout(30000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${paso} (${r.status}): ${d.error_description || d.error?.message || 'sin detalle'}`);
  return d;
}

async function pedirToken() {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const ahora = Math.floor(Date.now() / 1000);
  const datos = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({
    iss: clave.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: ahora, exp: ahora + 3600
  });
  const firma = createSign('RSA-SHA256').update(datos).sign(clave.private_key, 'base64url');
  const d = await pedir('Ingreso con la cuenta de servicio', 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: datos + '.' + firma })
  });
  return d.access_token;
}

// Los mismos informes que muestra el panel, para los últimos `dias` días
function informes(dias) {
  const rango = { startDate: `${dias - 1}daysAgo`, endDate: 'today' };
  const rep = (dim, met, limit) => ({
    dateRanges: [rango], dimensions: [{ name: dim }], metrics: [{ name: met }],
    orderBys: [{ metric: { metricName: met }, desc: true }], limit
  });
  return [
    {
      dateRanges: [
        { startDate: 'today', endDate: 'today', name: 'hoy' },
        { startDate: 'yesterday', endDate: 'yesterday', name: 'ayer' },
        { ...rango, name: 'actual' },
        { startDate: `${2 * dias - 1}daysAgo`, endDate: `${dias}daysAgo`, name: 'anterior' }
      ],
      metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }]
    },
    rep('pagePath', 'screenPageViews', 50),
    {
      ...rep('eventName', 'eventCount', 100),
      dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { matchType: 'BEGINS_WITH', value: 'menu_' } } }
    },
    rep('deviceCategory', 'activeUsers', 10),
    rep('sessionSource', 'sessions', 50)
  ];
}

try {
  const token = await pedirToken();
  const cabeceras = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const analytics = (metodo, cuerpo) => pedir('Google Analytics',
    `https://analyticsdata.googleapis.com/v1beta/properties/${PROPIEDAD}:${metodo}`,
    { method: 'POST', headers: cabeceras, body: JSON.stringify(cuerpo) });
  const soloFilas = (r) => ({ rows: r.rows || [] });

  const [semana, mes, dias] = await Promise.all([
    analytics('batchRunReports', { requests: informes(7) }),
    analytics('batchRunReports', { requests: informes(30) }),
    analytics('runReport', {
      dateRanges: [{ startDate: '29daysAgo', endDate: 'today' }],
      dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }], limit: 40
    })
  ]);

  const json = JSON.stringify({ 7: semana.reports.map(soloFilas), 30: mes.reports.map(soloFilas), dias: soloFilas(dias) });
  await pedir('Firestore',
    `https://firestore.googleapis.com/v1/projects/${PROYECTO}/databases/(default)/documents/informes/visitas`,
    {
      method: 'PATCH', headers: cabeceras,
      body: JSON.stringify({ fields: { json: { stringValue: json }, actualizado: { integerValue: String(Date.now()) } } })
    });
  console.log('Listo: estadísticas actualizadas.');
} catch (e) {
  fallar(e.message);
}
