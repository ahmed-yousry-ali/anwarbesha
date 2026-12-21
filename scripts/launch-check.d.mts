export interface LaunchInput {
  logoExists: boolean;
  heroExists: boolean;
  missingServiceImages: string[];
  provenanceOk: boolean;
  placeholdersInDist: string[];
  missingWorkMedia?: string[];
}

export interface WorkMediaEntry {
  type: string | null;
  key: string | null;
  posterKey: string | null;
}

export interface CheckRepoResult {
  input: LaunchInput & { missingWorkMedia: string[] };
  errors: string[];
  provenanceIssues: string[];
}

export function validateLaunch(input: LaunchInput): string[];
export function parseServiceImageKey(markdown: string): string | null;
export function extractHeroKey(source: string): string | null;
export function parseHeroKey(root?: string): string | null;
export function parseWorkItems(source: string): WorkMediaEntry[];
export function parseProvenanceRows(root?: string): Map<string, string[]> | null;
export function checkProvenance(
  rows: Map<string, string[]> | null,
  usedFiles: string[],
): string[];
export function logoExists(root?: string): boolean;
export function uploadExists(root: string, key: string | null): boolean;
export function publicMediaExists(root: string, key: string | null): boolean;
export function scanPlaceholders(root?: string): string[];
export function checkRepo(root?: string): CheckRepoResult;
