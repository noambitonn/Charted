export interface Finding {
  file: string;
  kind: string;
}
export function findSecrets(diff: string): Finding[];
export function isCommit(command: string): boolean;
export function commitIncludesUnstaged(command: string): boolean;
