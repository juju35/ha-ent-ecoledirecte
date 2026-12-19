// ── Store ──
// When a list is too big for a state attribute, the EcoleDirecte integration keeps it in its Store and leaves
// `[{ stored_in_store: true, store_key }]` in the attribute: the list is then asked once per state change over the
// websocket (`ecole_directe/get_stored_data`), and every card is told when it arrives.
import { valid } from "./core.js";

export const STORE_EVENT = "ecoledirecte-store";
export const _stored = new Map();

export const storedKey = (items) =>
  Array.isArray(items) && items.length === 1 && items[0]?.stored_in_store && items[0].store_key ? String(items[0].store_key) : "";

// The list of attribute `attr` of state `st`, fetched from the Store when it was moved there (empty until it arrives).
export const edList = (hass, st, attr) => {
  if (!valid(st)) return [];
  const items = st.attributes?.[attr];
  if (!Array.isArray(items)) return [];
  const key = storedKey(items);
  if (!key) return items;
  const stamp = st.last_updated || st.last_changed || "";
  const hit = _stored.get(key);
  if (hit && hit.stamp === stamp) return hit.data;
  if (!hit?.loading || hit.stamp !== stamp) {
    const prev = hit?.data || [];
    _stored.set(key, { stamp, data: prev, loading: true });
    Promise.resolve(hass?.callWS?.({ type: "ecole_directe/get_stored_data", key }))
      .then((res) => _stored.set(key, { stamp, data: Array.isArray(res?.data) ? res.data : [], loading: false }))
      .catch(() => _stored.set(key, { stamp, data: prev, loading: false }))
      .finally(() => window.dispatchEvent?.(new CustomEvent(STORE_EVENT)));
  }
  return hit?.data || [];
};

// Whether the list of attribute `attr` of state `st` is in the Store and not fetched yet (edList asks for it).
export const edLoading = (st, attr) => {
  const key = storedKey(st?.attributes?.[attr]);
  if (!key) return false;
  const hit = _stored.get(key);
  return !hit || (hit.loading && !hit.data.length);
};
