import { type AuthError, isAuthRetryableFetchError } from '@supabase/supabase-js'

export function signInProblem(error: AuthError, refusal: string): string {
  if (isAuthRetryableFetchError(error)) {
    return 'Service indisponible'
  }
  return refusal
}
