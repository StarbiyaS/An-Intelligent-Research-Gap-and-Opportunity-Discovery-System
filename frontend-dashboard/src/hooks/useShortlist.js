import { useEffect, useState } from 'react';
const keyFor = (topic) => `inteliresearch:shortlist:${topic.trim().toLowerCase()}`;
const read = (topic) => { try { return JSON.parse(localStorage.getItem(keyFor(topic))) || []; } catch { return []; } };

export function useShortlist(topic) {
  const [ids, setIds] = useState(() => read(topic));
  useEffect(() => setIds(read(topic)), [topic]);
  const toggle = (id) => setIds((cur) => {
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try { localStorage.setItem(keyFor(topic), JSON.stringify(next)); } catch {}
    return next;
  });
  return { ids, has: (id) => ids.includes(id), toggle };
}
