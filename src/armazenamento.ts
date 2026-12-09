/** sessionStorage com fallback em memória (o navegador do Instagram pode bloquear). */
const memoria = new Map<string, string>();

export function ler<T>(chave: string, padrao: T): T {
  let v: string | null | undefined = memoria.get(chave);
  try {
    v = sessionStorage.getItem(chave) ?? v;
  } catch {
    /* sem storage: fica a memória */
  }
  try {
    return v ? (JSON.parse(v) as T) : padrao;
  } catch {
    return padrao;
  }
}

export function gravar(chave: string, valor: unknown): void {
  const s = JSON.stringify(valor);
  memoria.set(chave, s); // sempre na memória também: vale se a escrita no storage falhar
  try {
    sessionStorage.setItem(chave, s);
  } catch {
    /* fica só na memória */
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
