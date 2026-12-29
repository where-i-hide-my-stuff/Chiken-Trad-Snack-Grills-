// The settings of .env.example that the site gets from the Cloudflare dashboard
const names = [
  'DATABASE_URL',
  'JWT_SECRET',
  'TOTP_KEY',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD',
  'SMTP_URL',
  'MAIL_FROM',
  'ORDER_EMAIL',
  'CONTACT_EMAIL',
  'REQUIRE_EMAIL_VERIFICATION',
  'IDLE_MINUTES',
  'DB_TIMEOUT_MS',
  'AUDIT_KEEP_DAYS',
  'CONTACT_KEEP_DAYS',
  'PAYMENT_TRANSFER_INSTRUCTIONS',
];

export function settings(env) {
  const values = {
    NODE_ENV: 'production',
    HOST: '0.0.0.0',
    PORT: '3000',
    TRUST_PROXY: '1',
    CURRENCY: 'LBP',
    MAIL_LANGUAGE: 'ar',
    RATE_LIMIT: env.RATE_LIMIT || '300',
    APP_ORIGIN: env.APP_ORIGIN ? new URL(env.APP_ORIGIN).origin : '',
  };
  for (const name of names) if (env[name]?.trim()) values[name] = env[name].trim();
  // PlanetScale and others add this for other programs. Ours would look for a file with the name "system"
  if (values.DATABASE_URL)
    values.DATABASE_URL = values.DATABASE_URL.replace(/([?&])sslrootcert=system(&|$)/, (_, a, b) => (b ? a : ''));
  return values;
}

// What is still wrong, in words that never show a value: everyone can see this page
export function problems(env, origin) {
  const has = (name) => Boolean(env[name]?.trim());
  const wrong = [];
  if (!/^postgres(ql)?:\/\//.test(env.DATABASE_URL?.trim() ?? ''))
    wrong.push('DATABASE_URL: the address of the database, starting with postgresql://');
  if ((env.JWT_SECRET?.trim().length ?? 0) < 32) wrong.push('JWT_SECRET: 32 or more random letters and numbers');
  if (!URL.canParse(env.APP_ORIGIN ?? '')) wrong.push(`APP_ORIGIN: ${origin}`);
  if (env.REQUIRE_EMAIL_VERIFICATION?.trim() !== 'false' && !(has('SMTP_URL') && has('MAIL_FROM')))
    wrong.push('SMTP_URL and MAIL_FROM, or REQUIRE_EMAIL_VERIFICATION: false while testing');
  if (has('ADMIN_PASSWORD') && (env.ADMIN_PASSWORD.trim().length < 12 || !has('ADMIN_EMAIL')))
    wrong.push('ADMIN_PASSWORD: 12 or more characters, together with ADMIN_EMAIL');
  return wrong;
}
