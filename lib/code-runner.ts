export type RunResult = {
  output: string;
  error: string | null;
  exitCode: number;
};

export async function runJavaScript(code: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const blob = new Blob([WORKER_CODE], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    let timeout: ReturnType<typeof setTimeout>;
    let resolved = false;

    const cleanup = () => { clearTimeout(timeout); worker.terminate(); };

    worker.onmessage = (e: MessageEvent) => {
      if (resolved) return;
      resolved = true;
      cleanup();
      resolve(e.data as RunResult);
    };

    timeout = setTimeout(() => {
      if (resolved) return;
      resolved = true;
      cleanup();
      resolve({ output: '', error: 'Execution timed out (5s limit)', exitCode: 1 });
    }, 5000);

    worker.postMessage(code);
  });
}

const WORKER_CODE = `
self.onmessage = function(e) {
  var code = e.data;
  var output = '';
  var error = null;

  var origLog = console.log;
  var origErr = console.error;
  var origWarn = console.warn;

  console.log = function() {
    var args = Array.prototype.slice.call(arguments);
    output += args.map(function(a) { return typeof a === 'object' ? JSON.stringify(a) : String(a); }).join(' ') + '\\n';
  };
  console.error = function() {
    var args = Array.prototype.slice.call(arguments);
    output += args.map(function(a) { return typeof a === 'object' ? JSON.stringify(a) : String(a); }).join(' ') + '\\n';
  };
  console.warn = function() {
    var args = Array.prototype.slice.call(arguments);
    output += args.map(function(a) { return typeof a === 'object' ? JSON.stringify(a) : String(a); }).join(' ') + '\\n';
  };

  try {
    var fn = new Function(code);
    fn();
  } catch (err) {
    error = err.message || String(err);
  }

  console.log = origLog;
  console.error = origErr;
  console.warn = origWarn;

  self.postMessage({ output: output, error: error, exitCode: error ? 1 : 0 });
};
`;
