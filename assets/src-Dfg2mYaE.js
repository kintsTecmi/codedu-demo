var g=Object.defineProperty;var w=(n,e,r)=>e in n?g(n,e,{enumerable:!0,configurable:!0,writable:!0,value:r}):n[e]=r;var s=(n,e,r)=>w(n,typeof e!="symbol"?e+"":e,r);const h="https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/",S={console:!0,visualPreview:!0,debugTrace:!1,packages:!1,offlineBundle:!0},y=`
let SQL = null;

async function ensureSqlJs(baseUrl) {
  if (SQL) return SQL;
  const indexURL = (baseUrl || '${h}').replace(/\\/+$/, '') + '/';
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
`;class k{constructor(){s(this,"id","sql");s(this,"label","SQL / SQLite (WASM)");s(this,"editorLanguage","sql");s(this,"fileExtension",".sql");s(this,"capabilities",S);s(this,"worker",null);s(this,"workerUrl",null);s(this,"runtimeBaseUrl",h);s(this,"activeTimer",null);s(this,"activeAbort",null)}ensureWorker(){if(this.worker)return this.worker;const e=new Blob([y],{type:"application/javascript"});return this.workerUrl=URL.createObjectURL(e),this.worker=new Worker(this.workerUrl),this.worker}destroyWorker(){this.activeTimer&&(clearTimeout(this.activeTimer),this.activeTimer=null),this.worker&&(this.worker.terminate(),this.worker=null),this.workerUrl&&(URL.revokeObjectURL(this.workerUrl),this.workerUrl=null)}async init(e){e.runtimeBaseUrl&&(this.runtimeBaseUrl=e.runtimeBaseUrl);const r=this.ensureWorker(),o=crypto.randomUUID();await new Promise((l,c)=>{const u=d=>{const i=d.data;i.id===o&&(r.removeEventListener("message",u),i.type==="ready"?l():c(new Error(i.error||"Error inicializando SQLite WASM")))};r.addEventListener("message",u),r.postMessage({type:"init",id:o,runtimeBaseUrl:this.runtimeBaseUrl})})}async execute(e){const r=performance.now(),o=this.ensureWorker(),l=crypto.randomUUID(),c=e.runtimeBaseUrl||this.runtimeBaseUrl;return await new Promise(u=>{let d=!1;const i=a=>{d||(d=!0,this.activeTimer&&(clearTimeout(this.activeTimer),this.activeTimer=null),this.activeAbort=null,o.removeEventListener("message",m),o.removeEventListener("error",p),u(a))},m=a=>{var f;const t=a.data;t.type==="stdout"?e.onStdout(t.text):t.type==="stderr"?e.onStderr(t.text):t.type==="visual"?e.onVisual(t.output):t.type==="status"?(f=e.onStatus)==null||f.call(e,t.message):t.type==="done"&&t.id===l&&i({ok:!!t.ok,durationMs:t.durationMs??Math.round(performance.now()-r),error:t.error})},p=a=>{e.onStderr(`Worker error: ${a.message}
`),i({ok:!1,durationMs:Math.round(performance.now()-r),error:a.message})};this.activeAbort=()=>{e.onStderr(`
[Consulta detenida por el usuario]
`),i({ok:!1,aborted:!0,durationMs:Math.round(performance.now()-r)})},e.timeoutMs>0&&(this.activeTimer=setTimeout(()=>{e.onStderr(`
[Tiempo límite excedido (${e.timeoutMs} ms).]
`),this.destroyWorker(),i({ok:!1,aborted:!0,durationMs:Math.round(performance.now()-r),error:"Timeout"})},e.timeoutMs)),o.addEventListener("message",m),o.addEventListener("error",p),o.postMessage({type:"run",id:l,code:e.code,runtimeBaseUrl:c})})}async abort(){const e=this.activeAbort;this.destroyWorker(),e==null||e()}async dispose(){this.destroyWorker()}}function M(){return new k}export{h as DEFAULT_SQLJS_CDN,S as SQLITE_CAPABILITIES,k as SqliteWasmAdapter,M as createSqliteAdapter};
