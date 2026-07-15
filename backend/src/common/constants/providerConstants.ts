export const TRANSACTION_REPO = Symbol('TransactionRepo');
export const AUTH_SESSION_REPO = Symbol('AUTH_SESSION_REPO');
export const REDIS = Symbol('REDIS');
export const REDISCLIENT = Symbol('REDISCLIENT');
export const PRISMA_TRANSACTION_CLIENT = Symbol('PRISMA_TRANSACTION_CLIENT');
export const STRIPE_PAYMENT_CLIENT = Symbol('STRIPE_PAYMENT_CLIENT');
export const HASHER = Symbol('HASHER');
export const TOKEN_ISSUER_REFRESH = Symbol('TOKEN_ISSUER_REFRESH');
export const TOKEN_ISSUER_ACCESS = Symbol('TOKEN_ISSUER_ACCESS');
export const AUTH_CRYPTOR = Symbol('AUTH_CRYPTOR');
export const AUTH_REGISTER_REPO = Symbol('AUTH_REGISTER_REPO');
export const AUTH_QUEUE = Symbol('AUTH_QUEUE');
export const AUTH_USER_REPO = Symbol('AUTH_USER_REPO');
export const REFRESH_TTL = Symbol('REFRESH_TTL');
export const EMAIL_FORGOT_PASSWORD_TTL = Symbol('EMAIL_FORGOT_PASSWORD_TTL');
export const AUTH_EMAIL_FORGOT_REPO = Symbol('AUTH_EMAIL_FORGOT_REPO');
// TODO(events): rename description — this token is used by every module's outbox repo
// (billing, booking, user, ...), not only billing.
export const OUTBOX_REPO = Symbol('BILLING_OUTBOX_REPO');
export const UOW = Symbol('UOW');
