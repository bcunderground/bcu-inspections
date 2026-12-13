// Tiny IndexedDB wrapper. Everything stays on this device.
const DB = (() => {
  let dbp;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open('bcu-inspections', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('reports')) d.createObjectStore('reports', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('blobs')) d.createObjectStore('blobs', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv', { keyPath: 'k' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode);
      const s = t.objectStore(store);
      let out;
      Promise.resolve(fn(s)).then(v => { out = v; });
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  }
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  // Fallback if the browser blocks storage (e.g. a preview window): keep data in memory only.
  const mem = { reports: new Map(), blobs: new Map(), kv: new Map() }, key = { reports: 'id', blobs: 'id', kv: 'k' };
  let useMem = false;
  const safe = (fn, memFn) => async (...a) => { if (!useMem) { try { return await fn(...a); } catch (e) { useMem = true; console.warn('Storage unavailable, using memory', e); } } return memFn(...a); };
  return {
    get: safe((store, id) => tx(store, 'readonly', s => req(s.get(id))), (store, id) => mem[store].get(id)),
    all: safe((store) => tx(store, 'readonly', s => req(s.getAll())), (store) => [...mem[store].values()]),
    put: safe((store, val) => tx(store, 'readwrite', s => req(s.put(val))), (store, val) => { mem[store].set(val[key[store]], val); }),
    del: safe((store, id) => tx(store, 'readwrite', s => req(s.delete(id))), (store, id) => { mem[store].delete(id); }),
    async getKV(k, def) { const r = await this.get('kv', k); return r ? r.v : def; },
    setKV(k, v) { return this.put('kv', { k, v }); },
  };
})();
