type AuthErrorLike = { code?: string | null; message?: string | null; status?: number | null }

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Email or password is incorrect.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Password is incorrect.',
  USER_ALREADY_EXISTS: 'An account with this email already exists.',
  EMAIL_NOT_VERIFIED: 'Please verify your email address to continue.',
  ACCOUNT_NOT_FOUND: 'No account found with this email.',
  USER_NOT_FOUND: 'No account found with this email.',
  PASSWORD_TOO_SHORT: 'Password is too short.',
  FAILED_TO_CREATE_USER: 'Could not create your account. Please try again.',
  FAILED_TO_CREATE_SESSION: 'Could not sign you in. Please try again.',
  CREDENTIAL_ACCOUNT_NOT_FOUND:
    'This email is registered with a different sign-in method.',
  INVALID_TOKEN: 'This reset link is invalid or has expired. Request a new one.',
  PASSWORD_TOO_LONG: 'Password is too long.',
  RESET_PASSWORD_DISABLED:
    'Password resets aren’t enabled right now. Please contact support.',
}

export const mapAuthError = (error: AuthErrorLike | null | undefined): string => {
  if (!error) return 'Something went wrong. Please try again.'
  const code = (error.code ?? '').toUpperCase()
  if (code && ERROR_MESSAGES[code]) return ERROR_MESSAGES[code]
  if (error.message) return error.message
  return 'Something went wrong. Please try again.'
}
