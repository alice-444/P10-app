import { Injectable, Logger } from '@nestjs/common';

const BASE_URL = 'https://api.jolpi.ca/ergast/f1';
// Limites Jolpica : 4 req/s et 500 req/h. On reste à 1 req/s au maximum.
const MIN_DELAY_MS = 1000;
const MAX_ATTEMPTS = 3;
const DEFAULT_RETRY_S = 60;
// Sans ce nom, le pare-feu de Jolpica répond 403 au client Node par défaut.
const USER_AGENT = 'f1-sync-client/1.0';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Seul point de l'application qui appelle une API F1 externe. */
@Injectable()
export class JolpicaClient {
  private readonly logger = new Logger(JolpicaClient.name);
  private queue: Promise<unknown> = Promise.resolve();
  private lastCall = 0;

  /** Les appels passent un par un dans une file unique. */
  get<T = any>(path: string): Promise<T> {
    const result = this.queue.then(() => this.request<T>(path));
    this.queue = result.catch(() => undefined);
    return result;
  }

  private async request<T>(path: string): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      await sleep(Math.max(0, this.lastCall + MIN_DELAY_MS - Date.now()));
      this.lastCall = Date.now();

      const response = await fetch(`${BASE_URL}/${path}`, {
        headers: { 'user-agent': USER_AGENT },
        signal: AbortSignal.timeout(15000),
      });
      if (response.ok) return (await response.json()) as T;

      if (response.status !== 429 || attempt >= MAX_ATTEMPTS) {
        throw new Error(`Jolpica ${response.status} sur ${path}`);
      }
      const wait =
        Number(response.headers.get('retry-after')) || DEFAULT_RETRY_S;
      this.logger.warn(`Quota atteint, nouvel essai dans ${wait} s`);
      await sleep(wait * 1000);
    }
  }
}
