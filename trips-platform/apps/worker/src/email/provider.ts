import { env } from "../env";
import { logger } from "../lib/logger";

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface EmailProvider {
  send(mail: OutgoingEmail): Promise<void>;
}

/** Development provider: prints the email (including links) instead of sending it. */
class ConsoleEmailProvider implements EmailProvider {
  async send(mail: OutgoingEmail): Promise<void> {
    logger.info({ to: mail.to, subject: mail.subject, text: mail.text }, "email (console provider)");
    if (env.NODE_ENV !== "test") console.log(`\n--- EMAIL to ${mail.to}: ${mail.subject}\n${mail.text}\n---\n`);
  }
}

/**
 * Resend HTTP API. NOT TESTED against the live service: the build environment had no
 * internet access. Check the request shape against Resend's current docs. Your sending
 * domain must be verified in Resend.
 */
class ResendEmailProvider implements EmailProvider {
  constructor(private readonly apiKey: string) {}
  async send(mail: OutgoingEmail): Promise<void> {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${this.apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`Email send failed with status ${res.status}`);
  }
}

export function createEmailProvider(): EmailProvider {
  if (env.EMAIL_PROVIDER === "resend") {
    if (!env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is required when EMAIL_PROVIDER=resend");
    return new ResendEmailProvider(env.RESEND_API_KEY);
  }
  return new ConsoleEmailProvider();
}
