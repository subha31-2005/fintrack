import nodemailer from 'nodemailer';

// Helper to determine if SMTP is configured
const isSMTPConfigured = () => {
  return (
    process.env.SMTP_USER &&
    process.env.SMTP_USER !== 'your_smtp_user' &&
    process.env.SMTP_PASS &&
    process.env.SMTP_PASS !== 'your_smtp_password'
  );
};

export const sendEmail = async (options) => {
  const mailOptions = {
    from: `"${process.env.FROM_NAME || 'FinTrack'}" <${process.env.FROM_EMAIL || 'noreply@fintrack.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };

  // 1. Priority 1: Resend API Delivery if configured
  if (process.env.RESEND_API_KEY) {
    try {
      // Free tier requires sending from onboarding@resend.dev
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `"${process.env.FROM_NAME || 'FinTrack Pro'}" <onboarding@resend.dev>`,
          to: [mailOptions.to],
          subject: mailOptions.subject,
          html: mailOptions.html || mailOptions.text,
        }),
      });

      const resData = await response.json();
      if (response.ok) {
        console.log(`Email sent successfully via Resend API: ${resData.id}`);
        return resData;
      } else {
        console.error('Resend API returned error:', resData);
      }
    } catch (error) {
      console.error('Resend API Call Error, falling back to SMTP/Mock:', error.message);
    }
  }

  // 2. Priority 2: SMTP mail delivery (Gmail/Mailtrap)
  if (isSMTPConfigured()) {
    try {
      const smtpPort = parseInt(process.env.SMTP_PORT || '2525', 10);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
        port: smtpPort,
        secure: smtpPort === 465, // True for port 465, false for 587 or others
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        tls: {
          rejectUnauthorized: false // Avoid self-signed certificate errors
        }
      });

      const info = await transporter.sendMail(mailOptions);
      console.log(`Email sent successfully via SMTP: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error('Nodemailer SMTP Error, falling back to logging mock OTP:', error.message);
    }
  }

  // 3. Fallback: Logging mock output to the node console for local testing
  console.log('\n=================== EMAIL MOCK LOG ===================');
  console.log(`To: ${mailOptions.to}`);
  console.log(`Subject: ${mailOptions.subject}`);
  console.log(`Message:\n${mailOptions.text}`);
  if (mailOptions.html) {
    console.log(`HTML Version Preview:\n${mailOptions.html}`);
  }
  console.log('======================================================\n');
  return { mock: true, message: 'Email logged to server console successfully.' };
};
