const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const emailTemplates = {
  emailVerification: ({ name, verificationUrl }) => ({
    subject: 'Verify Your Email - Smart Medical Clinics',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #1d4ed8, #3b82f6); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🏥 Smart Medical Clinics</h1>
        </div>
        <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1e293b;">Hello, ${name}!</h2>
          <p style="color: #64748b; line-height: 1.6;">
            Thank you for registering. Please verify your email address to activate your account.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; 
                      text-decoration: none; font-weight: bold; font-size: 16px;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">
            This link expires in 24 hours. If you didn't register, please ignore this email.
          </p>
        </div>
      </div>
    `,
  }),

  resetPassword: ({ name, resetUrl }) => ({
    subject: 'Password Reset - Smart Medical Clinics',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #1d4ed8, #3b82f6); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🏥 Smart Medical Clinics</h1>
        </div>
        <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #1e293b;">Password Reset Request</h2>
          <p style="color: #64748b;">Hello ${name}, you requested a password reset.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: #dc2626; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Reset Password
            </a>
          </div>
          <p style="color: #94a3b8; font-size: 14px;">This link expires in 30 minutes.</p>
        </div>
      </div>
    `,
  }),

  appointmentConfirmation: ({ name, appointmentNumber, doctorName, clinicName, date, time }) => ({
    subject: `Appointment Confirmed - ${appointmentNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #1d4ed8, #3b82f6); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🏥 Smart Medical Clinics</h1>
        </div>
        <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #16a34a;">✅ Appointment Confirmed!</h2>
          <p>Dear ${name}, your appointment has been booked successfully.</p>
          <div style="background: white; border: 2px solid #2563eb; border-radius: 10px; padding: 20px; margin: 20px 0;">
            <div style="text-align: center; margin-bottom: 15px;">
              <span style="background: #2563eb; color: white; padding: 8px 20px; border-radius: 20px; font-size: 20px; font-weight: bold;">
                ${appointmentNumber}
              </span>
            </div>
            <p><strong>Doctor:</strong> ${doctorName}</p>
            <p><strong>Clinic:</strong> ${clinicName}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
          </div>
          <p style="color: #64748b; font-size: 14px;">
            Please show your appointment number <strong>${appointmentNumber}</strong> at the clinic reception.
          </p>
        </div>
      </div>
    `,
  }),

  emergencyAlert: ({ clinicName, emergencyNumber, patientName, patientPhone, description, severity }) => ({
    subject: `🚨 EMERGENCY REQUEST - ${emergencyNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #dc2626; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🚨 EMERGENCY REQUEST</h1>
        </div>
        <div style="background: #fef2f2; padding: 30px; border-radius: 0 0 10px 10px; border: 2px solid #dc2626;">
          <h2 style="color: #dc2626;">Emergency at ${clinicName}</h2>
          <div style="background: white; border-radius: 8px; padding: 20px; margin: 15px 0;">
            <p><strong>Emergency Number:</strong> <span style="color: #dc2626; font-size: 18px;">${emergencyNumber}</span></p>
            <p><strong>Patient:</strong> ${patientName}</p>
            <p><strong>Phone:</strong> ${patientPhone || 'N/A'}</p>
            <p><strong>Severity:</strong> <span style="background: #dc2626; color: white; padding: 4px 12px; border-radius: 20px;">${severity.toUpperCase()}</span></p>
            <p><strong>Description:</strong> ${description}</p>
          </div>
          <p style="color: #dc2626; font-weight: bold;">⚠️ Please prepare emergency equipment immediately!</p>
        </div>
      </div>
    `,
  }),
};

const sendEmail = async ({ email, subject, template, data, html }) => {
  const transporter = createTransporter();
  const emailContent = template && emailTemplates[template] ? emailTemplates[template](data) : { subject, html };

  const mailOptions = {
    from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: emailContent.subject || subject,
    html: emailContent.html || html,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
