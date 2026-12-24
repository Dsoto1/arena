/* DIAGNOSTIC · C3-perf · not part of the game. Loaded by closed.js after the page.
   423 copies a cell with createImageBitmap and hands it to a worker, which draws and closes it. WebKit for Linux then releases a graphics texture on the
   worker's thread, and crashes now and then (Skia's texture list, REPORT.md 5.6). Here the worker is never started: 423 sharpens on the quiet page instead. */
if(typeof Z3_111C!=='undefined')Z3_111C.ok=false;
