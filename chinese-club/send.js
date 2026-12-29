/* Sends a registration for the Chinese Club, or a level result, to Edison's private Google Form (its answers land in his private Google Sheet).
   Used by /chinese-club/ and by the Chinese result of /level/. It works like /skinia/send.js: one person has one random code, so a level result can be matched with a registration.
   Google doesn't tell the page whether it saved an answer (mode "no-cors"), only whether the request got through.
   In this browser only: localStorage "chinese-club-reg" { id, name, level } and, from the level check to the registration, sessionStorage "chinese-club-level". */
window.chineseClub = (() => {
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScuBdLLaG94iWNISTKK-h9tWfj-CARC_ox8V9W8KjZFrrmLGw/formResponse';
  const ENTRY = { name: 572143556, contact: 1380173912, message: 1346683280, times: 1118110378, level: 301908470, code: 414443754 };
  const box = (store, key) => ({
    get: () => { try { return JSON.parse(window[store].getItem(key)); } catch { return null; } },
    set: v => { try { v ? window[store].setItem(key, JSON.stringify(v)) : window[store].removeItem(key); } catch {} },
  });
  return {
    reg: box('localStorage', 'chinese-club-reg'), level: box('sessionStorage', 'chinese-club-level'),
    code: () => [...crypto.getRandomValues(new Uint8Array(5))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join(''),
    async send(data) {
      const body = new URLSearchParams();
      for (const k in data) if (data[k]) body.set('entry.' + ENTRY[k], data[k]);
      const stop = new AbortController(), wait = setTimeout(() => stop.abort(), 15000);
      try { await fetch(FORM, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', body, signal: stop.signal }); }
      finally { clearTimeout(wait); }
    },
  };
})();
