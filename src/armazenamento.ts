/** sessionStorage com fallback em memória (o navegador do Instagram pode bloquear). */
const memoria = new Map<string, string>();

export function ler<T>(chave: string, padrao: T): T {
  try {
    const v = sessionStorage.getItem(chave);
    return v ? (JSON.parse(v) as T) : padrao;
  } catch {
    const v = memoria.get(chave);
    return v ? (JSON.parse(v) as T) : padrao;
  }
}

export function gravar(chave: string, valor: unknown): void {
  const s = JSON.stringify(valor);
  try {
    sessionStorage.setItem(chave, s);
  } catch {
    memoria.set(chave, s);
  }
}

export function apagar(chave: string): void {
  try {
    sessionStorage.removeItem(chave);
  } catch {
    /* sem storage */
  }
  memoria.delete(chave);
}
