const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
console.log('📧 Email config loaded:', {
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE,
  user: process.env.EMAIL_USER,
  pass: process.env.EMAIL_PASS ? '✅ Set' : '❌ Missing'
});
// Email templates
const getEmailTemplate = (template, data) => {
  const templates = {
    verification: {
      subject: 'Verify Your Email - Hog-Tie',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #007bff;">Welcome to Hog-Tie!</h2>
          <p>Hi ${data.name},</p>
          <p>Please verify your email address by clicking the button below:</p>
          <a href="${data.verificationUrl}" 
             style="display: inline-block; padding: 12px 24px; background-color: #007bff; 
                    color: white; text-decoration: none; border-radius: 4px; margin: 20px 0;">
            Verify Email
          </a>
          <p>Or copy this link: ${data.verificationUrl}</p>
          <p>This link expires in 24 hours.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">© ${new Date().getFullYear()} Hog-Tie. All rights reserved.</p>
        </div>
      `
    },
    'password-reset': {
      subject: 'Password Reset - Hog-Tie',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #007bff;">Password Reset Request</h2>
          <p>Hi ${data.name},</p>
          <p>You requested to reset your password. Click the button below to proceed:</p>
          <a href="${data.resetUrl}" 
             style="display: inline-block; padding: 12px 24px; background-color: #007bff; 
                    color: white; text-decoration: none; border-radius: 4px; margin: 20px 0;">
            Reset Password
          </a>
          <p>Or copy this link: ${data.resetUrl}</p>
          <p>This link expires in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">© ${new Date().getFullYear()} Hog-Tie. All rights reserved.</p>
        </div>
      `
    },
    'password-changed': {
      subject: 'Password Changed - Hog-Tie',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #28a745;">Password Changed Successfully</h2>
          <p>Hi ${data.name},</p>
          <p>Your password has been changed successfully.</p>
          <p>If you didn't make this change, please contact support immediately.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">© ${new Date().getFullYear()} Hog-Tie. All rights reserved.</p>
        </div>
      `
    }
  };

  return templates[template];
};

// Send email
exports.sendEmail = async ({ to, subject, template, data }) => {
  try {
    const emailTemplate = getEmailTemplate(template, data);
    
    await transporter.sendMail({
      from: `"Hog-Tie" <${process.env.EMAIL_FROM}>`,
      to,
      subject: emailTemplate.subject,
      html: emailTemplate.html
    });

    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
};