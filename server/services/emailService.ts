import sgMail from '@sendgrid/mail';
import { env } from '../config/env';

if (env.SENDGRID_API_KEY) {
  sgMail.setApiKey(env.SENDGRID_API_KEY);
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

async function sendEmail(options: EmailOptions): Promise<void> {
  if (env.USE_MOCKS || !env.SENDGRID_API_KEY) {
    console.log(`[emailService MOCK] To: ${options.to} | Subject: ${options.subject}`);
    return;
  }
  await sgMail.send({
    to: options.to,
    from: { email: env.SENDGRID_FROM_EMAIL, name: env.SENDGRID_FROM_NAME },
    subject: options.subject,
    html: options.html,
  });
}

export async function sendOtpEmail(email: string, otp: string): Promise<void> {
  await sendEmail({
    to: email,
    subject: 'Your verification code',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2>Verify your email</h2>
        <p>Enter the code below to continue your sign-up. It expires in 5 minutes.</p>
        <div style="font-size:36px;font-weight:bold;letter-spacing:8px;padding:20px;background:#f4f4f4;border-radius:8px;text-align:center">
          ${otp}
        </div>
        <p style="color:#888;font-size:13px;margin-top:24px">If you didn't request this, you can safely ignore it.</p>
      </div>
    `,
  });
}

export async function sendOnboardingEmail(
  email: string,
  name: string,
  didNumber: string,
  loginUrl: string,
): Promise<void> {
  await sendEmail({
    to: email,
    subject: 'Welcome! Your account is ready',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2>Welcome, ${name}!</h2>
        <p>Your account has been created and your DID number has been assigned:</p>
        <div style="font-size:24px;font-weight:bold;padding:16px;background:#f4f4f4;border-radius:8px;text-align:center">
          ${didNumber}
        </div>
        <p>You can now log in and start using your number:</p>
        <a href="${loginUrl}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:#fff;border-radius:6px;text-decoration:none;font-weight:bold">
          Log In to Your Account
        </a>
        <p style="color:#888;font-size:13px;margin-top:24px">
          If the button doesn't work, copy this link: <br/>
          <a href="${loginUrl}">${loginUrl}</a>
        </p>
      </div>
    `,
  });
}
