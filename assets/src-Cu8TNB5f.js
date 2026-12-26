var e=`https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/`,t={console:!0,visualPreview:!0,debugTrace:!1,packages:!1,offlineBundle:!0},n=`
let SQL = null;

async function ensureSqlJs(baseUrl) {
  if (SQL) return SQL;
  const indexURL = (baseUrl || '${e}').replace(/\\/+$/, '') + '/';
  self.postMessage({ type: 'status', message: 'Cargando SQLite (sql.js WASM)...' });
  importScripts(indexURL + 'sql-wasm.js');
  SQL = await initSqlJs({
    locateFile: (file) => indexURL + file,
  });
  return SQL;
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (msg.type === 'init') {
    try {
      await ensureSqlJs(msg.runtimeBaseUrl);
      self.postMessage({ type: 'ready', id: msg.id });
    } catch (err) {
      self.postMessage({ type: 'error', id: msg.id, error: String(err) });
    }
    return;
  }

  if (msg.type === 'run') {
    const start = performance.now();
    try {
      const SqlLib = await ensureSqlJs(msg.runtimeBaseUrl);
      self.postMessage({ type: 'status', message: 'Ejecutando SQL en SQLite...' });
      const db = new SqlLib.Database();
      try {
        const results = db.exec(msg.code);
        if (!results || results.length === 0) {
          const rowsModified = db.getRowsModified();
          self.postMessage({
            type: 'stdout',
            text: 'Sentencias SQL ejecutadas correctamente (filas modificadas: ' + rowsModified + ').\\n',
          });
        } else {
          results.forEach((res, idx) => {
            self.postMessage({
              type: 'stdout',
              text: 'Consulta #' + (idx + 1) + ': ' + res.values.length + ' fila(s) · columnas [' + res.columns.join(', ') + ']\\n',
            });
            self.postMessage({
              type: 'visual',
              output: {
                kind: 'table',
                columns: res.columns,
                rows: res.values,
              },
            });
          });
        }
      } finally {
        db.close();
      }
      self.postMessage({
        type: 'done',
        id: msg.id,
        ok: true,
        durationMs: Math.round(performance.now() - start),
      });
    } catch (err) {
      self.postMessage({ type: 'stderr', text: 'SQLite Error: ' + String(err) + '\\n' });
      self.postMessage({
        type: 'done',
        id: msg.id,
        ok: false,
        error: String(err),
        durationMs: Math.round(performance.now() - start),
      });
    }
  }
};
`,r=class{id=`sql`;label=`SQL / SQLite (WASM)`;editorLanguage=`sql`;fileExtension=`.sql`;capabilities=t;worker=null;workerUrl=null;runtimeBaseUrl=e;activeTimer=null;activeAbort=null;ensureWorker(){if(this.worker)return this.worker;let e=new Blob([n],{type:`application/javascript`});return this.workerUrl=URL.createObjectURL(e),this.worker=new Worker(this.workerUrl),this.worker}destroyWorker(){this.activeTimer&&=(clearTimeout(this.activeTimer),null),this.worker&&=(this.worker.terminate(),null),this.workerUrl&&=(URL.revokeObjectURL(this.workerUrl),null)}async init(e){e.runtimeBaseUrl&&(this.runtimeBaseUrl=e.runtimeBaseUrl);let t=this.ensureWorker(),n=crypto.randomUUID();await new Promise((e,r)=>{let i=a=>{let o=a.data;o.id===n&&(t.removeEventListener(`message`,i),o.type===`ready`?e():r(Error(o.error||`Error inicializando SQLite WASM`)))};t.addEventListener(`message`,i),t.postMessage({type:`init`,id:n,runtimeBaseUrl:this.runtimeBaseUrl})})}async execute(e){let t=performance.now(),n=this.ensureWorker(),r=crypto.randomUUID(),i=e.runtimeBaseUrl||this.runtimeBaseUrl;return await new Promise(a=>{let o=!1,s=e=>{o||(o=!0,this.activeTimer&&=(clearTimeout(this.activeTimer),null),this.activeAbort=null,n.removeEventListener(`message`,c),n.removeEventListener(`error`,l),a(e))},c=n=>{let i=n.data;i.type===`stdout`?e.onStdout(i.text):i.type===`stderr`?e.onStderr(i.text):i.type===`visual`?e.onVisual(i.output):i.type===`status`?e.onStatus?.(i.message):i.type===`done`&&i.id===r&&s({ok:!!i.ok,durationMs:i.durationMs??Math.round(performance.now()-t),error:i.error})},l=n=>{e.onStderr(`Worker error: ${n.message}
`),s({ok:!1,durationMs:Math.round(performance.now()-t),error:n.message})};this.activeAbort=()=>{e.onStderr(`
[Consulta detenida por el usuario]
`),s({ok:!1,aborted:!0,durationMs:Math.round(performance.now()-t)})},e.timeoutMs>0&&(this.activeTimer=setTimeout(()=>{e.onStderr(`
[Tiempo límite excedido (${e.timeoutMs} ms).]
`),this.destroyWorker(),s({ok:!1,aborted:!0,durationMs:Math.round(performance.now()-t),error:`Timeout`})},e.timeoutMs)),n.addEventListener(`message`,c),n.addEventListener(`error`,l),n.postMessage({type:`run`,id:r,code:e.code,runtimeBaseUrl:i})})}async abort(){let e=this.activeAbort;this.destroyWorker(),e?.()}async dispose(){this.destroyWorker()}};function i(){return new r}export{e as DEFAULT_SQLJS_CDN,t as SQLITE_CAPABILITIES,r as SqliteWasmAdapter,i as createSqliteAdapter};