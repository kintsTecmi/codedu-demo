var e=`https://cdn.jsdelivr.net/pyodide/v0.27.4/full/`,t={console:!0,visualPreview:!0,debugTrace:!0,packages:!0,offlineBundle:!0},n=`
let pyodide = null;
let loadedPackages = new Set();
let matplotlibHooked = false;
let tracerInstalled = false;

async function ensurePyodide(baseUrl) {
  if (pyodide) return pyodide;
  const indexURL = (baseUrl || '${e}').replace(/\\/+$/, '') + '/';
  self.postMessage({ type: 'status', message: 'Cargando Python (Pyodide)...' });
  importScripts(indexURL + 'pyodide.js');
  pyodide = await loadPyodide({ indexURL });
  pyodide.setStdout({
    batched: (text) => self.postMessage({ type: 'stdout', text: text + '\\n' }),
  });
  pyodide.setStderr({
    batched: (text) => self.postMessage({ type: 'stderr', text: text + '\\n' }),
  });
  return pyodide;
}

async function ensurePackages(packages) {
  if (!packages || packages.length === 0) return;
  const missing = packages
    .map((p) => p.trim())
    .filter((p) => p && !loadedPackages.has(p));
  if (missing.length === 0) return;

  self.postMessage({ type: 'status', message: 'Cargando paquetes: ' + missing.join(', ') + '...' });
  try {
    await pyodide.loadPackage(missing);
    missing.forEach((p) => loadedPackages.add(p));
  } catch (err) {
    await pyodide.loadPackage('micropip');
    const micropip = pyodide.pyimport('micropip');
    for (const pkg of missing) {
      await micropip.install(pkg);
      loadedPackages.add(pkg);
    }
  }
}

async function hookMatplotlibIfNeeded(code, packages) {
  const usesMpl =
    (packages && packages.includes('matplotlib')) ||
    /\\bmatplotlib\\b/.test(code);
  if (!usesMpl) return;

  if (!loadedPackages.has('matplotlib')) {
    await ensurePackages(['matplotlib']);
  }

  if (!matplotlibHooked) {
    pyodide.globals.set('__codedu_emit_png__', (b64) => {
      self.postMessage({
        type: 'visual',
        output: {
          kind: 'image',
          mime: 'image/png',
          data: 'data:image/png;base64,' + b64,
        },
      });
    });

    await pyodide.runPythonAsync(\`
import io, base64
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

def _codedu_show(*args, **kwargs):
    for fig_num in plt.get_fignums():
        fig = plt.figure(fig_num)
        buf = io.BytesIO()
        fig.savefig(buf, format='png', dpi=120, bbox_inches='tight')
        buf.seek(0)
        b64 = base64.b64encode(buf.read()).decode('utf-8')
        __codedu_emit_png__(b64)
        buf.close()
    plt.close('all')

plt.show = _codedu_show
\`);
    matplotlibHooked = true;
  }
}

async function ensureTracer() {
  if (tracerInstalled) return;
  await pyodide.runPythonAsync(\`
import sys, io, json, types

def __codedu_run_trace__(source_code, max_steps=400):
    snapshots = []
    out_buf = io.StringIO()
    old_stdout = sys.stdout
    step_count = 0

    def serialize_value(val, heap, depth=0):
        if val is None:
            return {"kind": "primitive", "type": "NoneType", "value": None}
        if isinstance(val, bool):
            return {"kind": "primitive", "type": "bool", "value": val}
        if isinstance(val, (int, float)):
            return {"kind": "primitive", "type": type(val).__name__, "value": val}
        if isinstance(val, str):
            return {"kind": "primitive", "type": "str", "value": val[:160]}

        oid = "py_" + str(id(val))
        tname = type(val).__name__

        if oid in heap or depth > 3:
            summary = f"{tname}({len(val)})" if hasattr(val, "__len__") else tname
            return {"kind": "ref", "heapId": oid, "summary": summary}

        if isinstance(val, (list, tuple, set)):
            heap[oid] = {"id": oid, "type": tname, "items": []}
            items = [serialize_value(x, heap, depth + 1) for x in list(val)[:30]]
            heap[oid]["items"] = items
            return {"kind": "ref", "heapId": oid, "summary": f"{tname}[{len(val)}]"}

        if isinstance(val, dict):
            heap[oid] = {"id": oid, "type": "dict", "entries": []}
            entries = []
            for k, v in list(val.items())[:30]:
                entries.append({"key": str(k), "value": serialize_value(v, heap, depth + 1)})
            heap[oid]["entries"] = entries
            return {"kind": "ref", "heapId": oid, "summary": f"dict({len(val)})"}

        if isinstance(val, (types.FunctionType, types.BuiltinFunctionType)):
            fname = getattr(val, "__name__", "fn")
            heap[oid] = {"id": oid, "type": "function", "repr": f"def {fname}(...)"}
            return {"kind": "ref", "heapId": oid, "summary": f"fn {fname}()"}

        if hasattr(val, "__dict__"):
            heap[oid] = {"id": oid, "type": tname, "entries": []}
            entries = []
            for k, v in list(vars(val).items())[:25]:
                if not k.startswith("__"):
                    entries.append({"key": str(k), "value": serialize_value(v, heap, depth + 1)})
            heap[oid]["entries"] = entries
            return {"kind": "ref", "heapId": oid, "summary": f"{tname} instance"}

        heap[oid] = {"id": oid, "type": tname, "repr": repr(val)[:160]}
        return {"kind": "ref", "heapId": oid, "summary": tname}

    def capture_stack(frame):
        frames = []
        cur = frame
        while cur is not None:
            if cur.f_code.co_filename == "<codedu>":
                frames.append(cur)
            cur = cur.f_back
        frames.reverse()
        heap = {}
        call_stack = []
        for idx, fr in enumerate(frames):
            fn_name = "Global" if fr.f_code.co_name == "<module>" else fr.f_code.co_name
            loc = {}
            for k, v in fr.f_locals.items():
                if k.startswith("__"):
                    continue
                if isinstance(v, types.ModuleType):
                    continue
                loc[k] = serialize_value(v, heap)
            call_stack.append({
                "frameId": f"f_{idx}_{id(fr)}",
                "functionName": fn_name,
                "line": fr.f_lineno,
                "locals": loc,
            })
        return call_stack, heap

    def tracer(frame, event, arg):
        nonlocal step_count
        if frame.f_code.co_filename != "<codedu>":
            return tracer
        if event not in ("line", "call", "return", "exception"):
            return tracer
        if step_count >= max_steps:
            raise RuntimeError(f"Límite de {max_steps} pasos de depuración alcanzado.")

        call_stack, heap = capture_stack(frame)
        snap = {
            "step": step_count,
            "line": frame.f_lineno,
            "event": event,
            "stdout": out_buf.getvalue(),
            "callStack": call_stack,
            "heap": heap,
        }
        if event == "exception" and arg is not None:
            snap["error"] = {"type": arg[0].__name__, "message": str(arg[1])}
        snapshots.append(snap)
        step_count += 1
        return tracer

    try:
        compiled = compile(source_code, "<codedu>", "exec")
        ns = {"__name__": "__main__"}
        sys.stdout = out_buf
        sys.settrace(tracer)
        exec(compiled, ns, ns)
    except Exception as exc:
        if not snapshots or "error" not in snapshots[-1]:
            snapshots.append({
                "step": step_count,
                "line": getattr(exc, "lineno", 1) or 1,
                "event": "exception",
                "stdout": out_buf.getvalue(),
                "callStack": snapshots[-1]["callStack"] if snapshots else [],
                "heap": snapshots[-1]["heap"] if snapshots else {},
                "error": {"type": type(exc).__name__, "message": str(exc)},
            })
    finally:
        sys.settrace(None)
        sys.stdout = old_stdout

    return json.dumps(snapshots)
\`);
  tracerInstalled = true;
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (msg.type === 'init') {
    try {
      await ensurePyodide(msg.runtimeBaseUrl);
      await ensurePackages(msg.packages);
      self.postMessage({ type: 'ready', id: msg.id });
    } catch (err) {
      self.postMessage({ type: 'error', id: msg.id, error: String(err) });
    }
    return;
  }

  if (msg.type === 'run') {
    const start = performance.now();
    try {
      await ensurePyodide(msg.runtimeBaseUrl);
      await ensurePackages(msg.packages);
      await hookMatplotlibIfNeeded(msg.code, msg.packages);
      self.postMessage({ type: 'status', message: 'Ejecutando Python...' });

      const ns = pyodide.globals.get('dict')();
      try {
        await pyodide.runPythonAsync(msg.code, { globals: ns });
      } finally {
        ns.destroy();
      }
      self.postMessage({ type: 'done', id: msg.id, ok: true, durationMs: Math.round(performance.now() - start) });
    } catch (err) {
      self.postMessage({ type: 'stderr', text: String(err) + '\\n' });
      self.postMessage({
        type: 'done',
        id: msg.id,
        ok: false,
        error: String(err),
        durationMs: Math.round(performance.now() - start),
      });
    }
    return;
  }

  if (msg.type === 'trace') {
    try {
      await ensurePyodide(msg.runtimeBaseUrl);
      await ensurePackages(msg.packages);
      await ensureTracer();
      self.postMessage({ type: 'status', message: 'Grabando traza paso a paso (Python)...' });

      const fn = pyodide.globals.get('__codedu_run_trace__');
      const jsonStr = fn(msg.code, msg.maxSteps || 400);
      self.postMessage({ type: 'trace-done', id: msg.id, snapshots: JSON.parse(jsonStr) });
    } catch (err) {
      self.postMessage({ type: 'trace-error', id: msg.id, error: String(err) });
    }
  }
};
`,r=class{id=`python`;label=`Python 3 (Pyodide)`;editorLanguage=`python`;fileExtension=`.py`;capabilities=t;worker=null;workerUrl=null;runtimeBaseUrl=e;activeReject=null;activeTimer=null;ensureWorker(){if(this.worker)return this.worker;let e=new Blob([n],{type:`application/javascript`});return this.workerUrl=URL.createObjectURL(e),this.worker=new Worker(this.workerUrl),this.worker}destroyWorker(){this.activeTimer&&=(clearTimeout(this.activeTimer),null),this.worker&&=(this.worker.terminate(),null),this.workerUrl&&=(URL.revokeObjectURL(this.workerUrl),null)}async init(e){e.runtimeBaseUrl&&(this.runtimeBaseUrl=e.runtimeBaseUrl);let t=this.ensureWorker(),n=crypto.randomUUID();await new Promise((r,i)=>{let a=e=>{let o=e.data;o.id===n&&(t.removeEventListener(`message`,a),o.type===`ready`?r():i(Error(o.error||`Error inicializando Pyodide`)))};t.addEventListener(`message`,a),t.postMessage({type:`init`,id:n,runtimeBaseUrl:this.runtimeBaseUrl,packages:e.packages})})}async execute(e){let t=performance.now(),n=this.ensureWorker(),r=crypto.randomUUID(),i=e.runtimeBaseUrl||this.runtimeBaseUrl;return await new Promise(a=>{let o=!1,s=e=>{o||(o=!0,this.activeTimer&&=(clearTimeout(this.activeTimer),null),this.activeReject=null,n.removeEventListener(`message`,c),n.removeEventListener(`error`,l),a(e))},c=n=>{let i=n.data;i.type===`stdout`?e.onStdout(i.text):i.type===`stderr`?e.onStderr(i.text):i.type===`visual`?e.onVisual(i.output):i.type===`status`?e.onStatus?.(i.message):i.type===`done`&&i.id===r&&s({ok:!!i.ok,durationMs:i.durationMs??Math.round(performance.now()-t),error:i.error})},l=n=>{e.onStderr(`Worker error: ${n.message}
`),s({ok:!1,durationMs:Math.round(performance.now()-t),error:n.message})};this.activeReject=()=>{e.onStderr(`
[Ejecución detenida por el usuario]
`),s({ok:!1,aborted:!0,durationMs:Math.round(performance.now()-t)})},e.timeoutMs>0&&(this.activeTimer=setTimeout(()=>{e.onStderr(`
[Tiempo límite excedido (${e.timeoutMs} ms). Posible bucle infinito.]
`),this.destroyWorker(),s({ok:!1,aborted:!0,durationMs:Math.round(performance.now()-t),error:`Timeout`})},e.timeoutMs)),n.addEventListener(`message`,c),n.addEventListener(`error`,l),n.postMessage({type:`run`,id:r,code:e.code,packages:e.packages,runtimeBaseUrl:i})})}async trace(e){let t=this.ensureWorker(),n=crypto.randomUUID(),r=e.runtimeBaseUrl||this.runtimeBaseUrl;return await new Promise((i,a)=>{let o=!1,s=()=>{this.activeTimer&&=(clearTimeout(this.activeTimer),null),this.activeReject=null,t.removeEventListener(`message`,c)},c=t=>{let r=t.data;if(r.type===`status`)e.onStatus?.(r.message);else if(r.type===`trace-done`&&r.id===n){if(o)return;o=!0,s(),i(r.snapshots)}else if(r.type===`trace-error`&&r.id===n){if(o)return;o=!0,s(),a(Error(r.error))}};this.activeReject=()=>{o||(o=!0,s(),a(Error(`Depuración detenida por el usuario`)))},e.timeoutMs>0&&(this.activeTimer=setTimeout(()=>{o||(o=!0,this.destroyWorker(),a(Error(`Tiempo límite de depuración excedido (${e.timeoutMs} ms)`)))},Math.max(e.timeoutMs,1e4))),t.addEventListener(`message`,c),t.postMessage({type:`trace`,id:n,code:e.code,packages:e.packages,maxSteps:e.maxSteps??400,runtimeBaseUrl:r})})}async abort(){let e=this.activeReject;this.destroyWorker(),e?.()}async dispose(){this.destroyWorker()}};function i(){return new r}export{e as DEFAULT_PYODIDE_CDN,t as PYTHON_CAPABILITIES,r as PythonPyodideAdapter,i as createPythonAdapter};