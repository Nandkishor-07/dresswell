
import { Resend } from "resend";

interface SendVerificationEmailInput {
  email: string;
  token: string;
}

function getAppUrl(): string {
  const isProduction = process.env.VERCEL_ENV === "production";

  const appUrl = isProduction
    ? process.env.APP_URL
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.APP_URL;

  if (!appUrl) {
    throw new Error("APP_URL_CONFIGURATION_MISSING");
  }

  return appUrl;
}

export async function sendVerificationEmail({
  email,
  token,
}: SendVerificationEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;

  if (!apiKey || !emailFrom) {
    console.error("Email configuration is incomplete.");
    throw new Error("EMAIL_CONFIGURATION_MISSING");
  }

  const appUrl = getAppUrl();
  const resend = new Resend(apiKey);

  const verificationUrl = new URL(
    "/api/v1/auth/verify-email",
    appUrl
  );

  verificationUrl.searchParams.set("token", token);

  const { error } = await resend.emails.send({
    from: emailFrom,
    to: email,
    subject: "Verify your Dresswell account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #292A27;">
        <h1>Welcome to Dresswell</h1>
        <p>Thank you for creating your Dresswell account.</p>
        <p>Please verify your email address to get started.</p>
        <p style="margin: 32px 0;">
          <a href="${verificationUrl.toString()}"
             style="background-color: #292A27; color: #ffffff; padding: 14px 24px; text-decoration: none; border-radius: 4px;">
            Verify Email Address
          </a>
        </p>
        <p>If you didn't create this account, you can ignore this email.</p>
        <p style="color: #777777; font-size: 13px;">
          This verification link will expire in 24 hours.
        </p>
        <p>The Dresswell Team</p>
      </div>
    `,
  });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error("VERIFICATION_EMAIL_SEND_FAILED");
  }
}
