import nodemailer from 'nodemailer';
import ApiError from '../utils/ApiError.js';

const ROLE_LABELS = {
  tourist: 'Tourist Account',
  hotel: 'Hotel Owner Partner',
  guide: 'Tour Guide Partner',
};

const createTransporter = () => {
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');

  if (!user || !pass || user.includes('your_') || pass.includes('your_')) {
    throw new ApiError(
      500,
      'Email service is not configured. Please set valid SMTP_USER and SMTP_PASS in backend/.env.'
    );
  }

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number.parseInt(process.env.SMTP_PORT || '465', 10);

  return {
    user,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  };
};

/**
 * Builds the branded Ceylon Escape verification email HTML featuring the official business logo,
 * role badge, and 6-digit verification code formatted for Gmail & desktop/mobile clients.
 */
export const buildVerificationEmailHtml = ({ fullName, role, code }) => {
  const roleLabel = ROLE_LABELS[role] || 'Ceylon Escape Member';
  const safeName = String(fullName || 'Traveler')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Verify Your Ceylon Escape Account</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;color:#14362B;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E8DFD1;box-shadow:0 10px 30px rgba(20,54,43,0.08);">
            <!-- Branded Header with Ceylon Escape Business Logo -->
            <tr>
              <td style="background-color:#14362B;padding:28px 32px;text-align:left;">
                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="width:46px;height:46px;background-color:#1B4332;border:1px solid #C59B43;border-radius:12px;text-align:center;vertical-align:middle;">
                      <span style="font-size:22px;line-height:46px;color:#E2C67E;font-weight:bold;">&#10022;</span>
                    </td>
                    <td style="padding-left:14px;vertical-align:middle;">
                      <div style="font-size:20px;font-weight:800;color:#FFFFFF;letter-spacing:-0.3px;">Ceylon Escape</div>
                      <div style="font-size:10px;font-weight:700;color:#E2C67E;letter-spacing:2.2px;text-transform:uppercase;margin-top:2px;">Discover Sri Lanka</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Gold Accent Bar -->
            <tr>
              <td style="height:4px;background:linear-gradient(90deg,#C59B43,#0F766E);"></td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding:32px;">
                <div style="display:inline-block;background-color:#EDF4F1;color:#0F766E;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:6px 12px;border-radius:999px;">
                  ${roleLabel}
                </div>

                <h1 style="margin:16px 0 8px;font-size:22px;font-weight:800;color:#14362B;">
                  Verify Your Email Address
                </h1>

                <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#2D4F43;">
                  Ayubowan <strong>${safeName}</strong>, thank you for registering with <strong>Ceylon Escape</strong>.
                  Use the 6-digit verification code below to authenticate your email address and activate your account:
                </p>

                <!-- 6-Digit Verification Code Box -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0;">
                  <tr>
                    <td align="center" style="background-color:#FAF8F5;border:2px dashed #C59B43;border-radius:16px;padding:22px;">
                      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.8px;color:#0F766E;margin-bottom:8px;">
                        Email Verification Code
                      </div>
                      <div style="font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:800;letter-spacing:10px;color:#14362B;">
                        ${code}
                      </div>
                      <div style="font-size:12px;color:#5B756B;margin-top:10px;">
                        This code expires in <strong>15 minutes</strong>.
                      </div>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#4B665C;">
                  For your security, never share this verification code with anyone. Ceylon Escape representatives will never ask for your password or OTP code.
                </p>

                <p style="margin:0;font-size:12px;line-height:1.5;color:#7A9088;">
                  If you did not create an account on Ceylon Escape, you can safely ignore this email.
                </p>
              </td>
            </tr>

            <!-- Business Footer -->
            <tr>
              <td style="background-color:#F4EFE6;padding:20px 32px;border-top:1px solid #E8DFD1;text-align:center;">
                <div style="font-size:12px;font-weight:700;color:#14362B;">Ceylon Escape Tourism &amp; Hospitality Platform</div>
                <div style="font-size:11px;color:#5B756B;margin-top:4px;">
                  42 Galle Face Terrace, Colombo 03, Sri Lanka &bull; concierge@ceylonescape.lk
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

/**
 * Sends the 6-digit verification code via configured SMTP (e.g. Gmail SMTP).
 */
export const sendVerificationEmail = async ({ to, fullName, role, code }) => {
  const { transporter, user } = createTransporter();
  const configuredFrom = process.env.EMAIL_FROM || '';
  const fromAddress =
    configuredFrom && !configuredFrom.includes('your_gmail')
      ? configuredFrom
      : `Ceylon Escape <${user}>`;

  const subject = `${code} is your Ceylon Escape verification code`;
  const html = buildVerificationEmailHtml({ fullName, role, code });
  const text = `Ayubowan ${fullName},\n\nYour Ceylon Escape (${ROLE_LABELS[role] || role}) verification code is: ${code}\nThis code expires in 15 minutes.\n\nCeylon Escape — Colombo, Sri Lanka`;

  try {
    await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text,
      html,
    });
  } catch (err) {
    throw new ApiError(
      502,
      `Failed to send verification email to ${to}: ${err.message}`
    );
  }

  return { deliveryMode: 'smtp' };
};
