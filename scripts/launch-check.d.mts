export interface LaunchInput {
  logoExists: boolean;
  heroExists: boolean;
  missingServiceImages: string[];
  provenanceOk: boolean;
  placeholdersInDist: string[];
}

export function validateLaunch(input: LaunchInput): string[];
