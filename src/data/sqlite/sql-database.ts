// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export type SqlValue = string | number | null;

/** O pouco de SQLite que o caderno usa. No celular é o do Expo; nos testes, o do Node. */
export interface SqlDatabase {
  /** Executa instruções sem parâmetros, separadas por ponto e vírgula. */
  execute(sql: string): Promise<void>;
  run(sql: string, values: readonly SqlValue[]): Promise<void>;
  all<Row>(sql: string, values?: readonly SqlValue[]): Promise<Row[]>;
  /** Se o trabalho falhar no meio, nada fica gravado. */
  transaction(work: () => Promise<void>): Promise<void>;
}
