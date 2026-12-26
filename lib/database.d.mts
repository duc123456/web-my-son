export type QueryFn = <T = Record<string, string>>(sql: string, params?: (string | number)[]) => Promise<T[]>;
type Database = {
  query: QueryFn;
  transaction: <T>(callback: (run: QueryFn) => Promise<T>) => Promise<T>;
  close: () => void | Promise<void>;
};
export function database(): Promise<Database>;
export const dataDir: string;
export function hashPassword(password: string): Promise<string>;
export function verifyPassword(input: string, stored: string): Promise<boolean>;
