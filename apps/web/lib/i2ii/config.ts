import 'server-only';

type Env = Record<string, string | undefined>;

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  apiUrl: string;
}
export interface EmailConfig {
  apiKey: string;
  from: string;
  replyTo: string | null;
  notify: string | null;
  apiUrl: string;
}
export interface I2iiConfig {
  /** Fictional in-memory database and stub services. Never true in production. */
  demo: boolean;
  supabase: { url: string; secretKey: string; publishableKey: string | null } | null;
  secret: string | null;
  razorpay: RazorpayConfig | null;
  email: EmailConfig | null;
  contactEmail: string | null;
}

/** Where `pnpm test:e2e` runs its stand-ins for Razorpay and Resend. Used in demo mode only. */
const DEMO_SERVICES = 'http://127.0.0.1:3101';

/**
 * Every integration is optional. Whatever is missing is switched off and the page says so,
 * which lets the site deploy before all the keys exist.
 */
export function readConfig(env: Env = process.env): I2iiConfig {
  const value = (name: string) => env[name]?.trim() || null;
  const contactEmail = value('I2II_CONTACT_EMAIL');

  if (env.DEMO_DATA === '1' && env.VERCEL_ENV !== 'production') {
    return {
      demo: true,
      supabase: null,
      secret: 'demo-only-signing-secret-not-for-production',
      razorpay: {
        keyId: 'rzp_test_demo',
        keySecret: 'demo-key-secret',
        webhookSecret: 'demo-webhook-secret',
        apiUrl: `${DEMO_SERVICES}/razorpay`,
      },
      email: {
        apiKey: 'demo',
        from: 'I2II demo <demo@example.com>',
        replyTo: null,
        notify: 'team@example.com',
        apiUrl: `${DEMO_SERVICES}/resend`,
      },
      contactEmail: contactEmail ?? 'hello@example.com',
    };
  }

  const url = value('SUPABASE_URL');
  const secretKey = value('SUPABASE_SECRET_KEY') ?? value('SUPABASE_SERVICE_ROLE_KEY');
  const secret = value('I2II_SECRET');
  const keyId = value('RAZORPAY_KEY_ID');
  const keySecret = value('RAZORPAY_KEY_SECRET');
  const webhookSecret = value('RAZORPAY_WEBHOOK_SECRET');
  const apiKey = value('RESEND_API_KEY');
  const from = value('EMAIL_FROM');

  return {
    demo: false,
    supabase:
      url && secretKey
        ? {
            url,
            secretKey,
            publishableKey: value('SUPABASE_PUBLISHABLE_KEY') ?? value('SUPABASE_ANON_KEY'),
          }
        : null,
    // A short secret would make download links and admin sessions guessable.
    secret: secret && secret.length >= 32 ? secret : null,
    razorpay:
      keyId && keySecret && webhookSecret
        ? { keyId, keySecret, webhookSecret, apiUrl: 'https://api.razorpay.com/v1' }
        : null,
    email:
      apiKey && from
        ? {
            apiKey,
            from,
            replyTo: contactEmail,
            notify: value('I2II_NOTIFY_EMAIL'),
            apiUrl: 'https://api.resend.com',
          }
        : null,
    contactEmail,
  };
}

/** What is ready to use, given the configuration. */
export function features(config: I2iiConfig = readConfig()) {
  const data = config.demo || Boolean(config.supabase && config.secret);
  return {
    submissions: data,
    // Selling needs email too: it is how a buyer gets back to a guide they have paid for.
    sales: data && Boolean(config.razorpay && config.email),
  };
}
