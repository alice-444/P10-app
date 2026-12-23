/** Message d'une erreur attrapée, dont le type n'est pas garanti. */
export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);
