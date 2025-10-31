import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendWelcomeEmail(email: string, firstName: string, role: string) {
    const html = `
      <h2>Welcome to Petrol Pump Management System</h2>
      <p>Hello ${firstName},</p>
      <p>Your account has been created successfully. You can now log in to the system.</p>
      <p>Your role: ${role}</p>
      <a href="${process.env.FRONTEND_URL}/login" 
         style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Login
      </a>
    `;

    await this.transporter.sendMail({
      from: process.env.SMTP_USER,
      to: email,
      subject: 'Welcome to Petrol Pump Management System',
      html,
    });
  }

  async sendPasswordResetEmail(email: string, resetToken: string, firstName: string) {
    const html = `
      <h2>Password Reset Request</h2>
      <p>Hello ${firstName},</p>
      <p>You have requested to reset your password. Click the link below to reset it:</p>
      <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}" 
         style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Reset Password
      </a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    await this.transporter.sendMail({
      from: process.env.SMTP_USER,
      to: email,
      subject: 'Password Reset Request',
      html,
    });
  }
}
