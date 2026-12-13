// Zugangs-Server der Werkbank Elektrotechnik: ein Worker mit einem einzigen Durable Object (SQLite-Speicher).
// Ein einziges Objekt genügt (eine Lehrkraft, wenige Klassen) und hält alles stark konsistent.
// Keine Protokolle: kein console.log, `observability` ist in wrangler.jsonc aus.
import { DurableObject } from 'cloudflare:workers';
import { aufrufAn, bearbeite } from './router.js';
import { Zugang } from './zugang.js';

export class ZugangSpeicher extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const s = ctx.storage;
    this.logik = new Zugang({
      get: (k) => s.get(k),
      put: (k, v) => s.put(k, v),
      delete: (k) => s.delete(k),
      list: (o) => s.list(o),
    }, env);
  }

  /** Einziger RPC-Einstieg; der Verteiler lässt nur bekannte Methoden zu. */
  async aufruf(name, daten) {
    return aufrufAn(this.logik, name, daten);
  }
}

function speicher(env) {
  const ns = env.ZUGANG;
  const j = env.JURISDICTION === undefined ? 'eu' : env.JURISDICTION;
  return (j ? ns.jurisdiction(j) : ns).getByName('zugang');
}

export default {
  async fetch(request, env) {
    return bearbeite(request, env, speicher(env));
  },
};
