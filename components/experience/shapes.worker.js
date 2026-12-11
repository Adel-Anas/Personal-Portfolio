import { buildAllShapes } from "./shapes";

/**
 * Builds every particle form off the main thread. Same code and seeds as on the
 * main thread, so the point clouds are identical; the buffers are transferred,
 * not copied.
 */
self.onmessage = (event) => {
  const shapes = buildAllShapes(event.data.count);
  self.postMessage(
    shapes,
    Object.values(shapes).map((points) => points.buffer)
  );
};
