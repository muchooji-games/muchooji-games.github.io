// Reassemble the original Godot export's large files from browser-uploadable parts.
(() => {
  const originalFetch = window.fetch.bind(window);
  const manifest = {"index.wasm":{"type":"application/wasm","size":32012415,"parts":[{"name":"index.wasm.part00.bin","size":16777216},{"name":"index.wasm.part01.bin","size":15235199}]},"index.pck":{"type":"application/octet-stream","size":62263284,"parts":[{"name":"index.wave-v02.pck.part00.bin","size":16777216},{"name":"index.wave-v02.pck.part01.bin","size":16777216},{"name":"index.wave-v02.pck.part02.bin","size":16777216},{"name":"index.wave-v02.pck.part03.bin","size":11931636}]}};
  const mapped = new Map(Object.entries(manifest).map(([name, entry]) =>
    [new URL(name, document.baseURI).href, entry]));
  window.fetch = function(input, init) {
    const url = new URL(input instanceof Request ? input.url : input, document.baseURI).href;
    const entry = mapped.get(url);
    const method = init?.method || (input instanceof Request ? input.method : 'GET');
    if (!entry || method.toUpperCase() !== 'GET') return originalFetch(input, init);
    let index = 0, reader = null, count = 0;
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          while (true) {
            if (!reader) {
              if (index >= entry.parts.length) { controller.close(); return; }
              const part = entry.parts[index];
              const res = await originalFetch(new URL(part.name, document.baseURI), {signal: init?.signal});
              if (!res.ok || !res.body) throw new Error('ゲームデータの読み込み失敗: ' + part.name);
              reader = res.body.getReader();
              count = 0;
            }
            const chunk = await reader.read();
            if (!chunk.done) { count += chunk.value.byteLength; controller.enqueue(chunk.value); return; }
            if (count !== entry.parts[index].size) throw new Error('ゲームデータのサイズ不一致: ' + entry.parts[index].name);
            reader.releaseLock(); reader = null; index++;
          }
        } catch (err) { controller.error(err); }
      },
      cancel(reason) { return reader?.cancel(reason); }
    });
    return Promise.resolve(new Response(stream, {headers: {
      'Content-Type': entry.type, 'Content-Length': String(entry.size)
    }}));
  };
})();
