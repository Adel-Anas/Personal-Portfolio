import { SHAPE_FACTORIES, coherentOrder } from "./shapes";

/**
 * Builds the particle forms without blocking the page: in a Web Worker when the
 * browser allows it, otherwise on the main thread one form per task, so no
 * single task gets long. Resolves to { [key]: Float32Array(count * 3) }.
 */
export function loadShapes(count) {
  return inWorker(count).catch(() => inSlices(count));
}

function inWorker(count) {
  return new Promise((resolve, reject) => {
    let worker;
    try {
      worker = new Worker(new URL("./shapes.worker.js", import.meta.url));
    } catch (error) {
      reject(error);
      return;
    }
    worker.onmessage = (event) => {
      worker.terminate();
      resolve(event.data);
    };
    worker.onerror = (event) => {
      event.preventDefault?.();
      worker.terminate();
      reject(event);
    };
    worker.postMessage({ count });
  });
}

function inSlices(count) {
  const entries = Object.entries(SHAPE_FACTORIES);
  const out = {};
  return new Promise((resolve) => {
    const step = (i) => {
      if (i === entries.length) {
        resolve(out);
        return;
      }
      const [key, factory] = entries[i];
      out[key] = coherentOrder(factory(count));
      setTimeout(() => step(i + 1), 0);
    };
    step(0);
  });
}
