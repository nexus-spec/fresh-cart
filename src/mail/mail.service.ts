// src/mail/mail.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private mailerService: MailerService) {}

  async testConnection(): Promise<boolean> {
    try {
      // Try to verify the SMTP connection
      if (typeof (this.mailerService as any).transport?.verify === 'function') {
        await (this.mailerService as any).transport.verify();
        this.logger.log('✅ Mailer connection verified');
        return true;
      }
      // If verify is not available, try sending a test email (optional)
      await this.mailerService.sendMail({
        to: 'test@example.com',
        subject: 'Test Connection',
        text: 'This is a test connection email.',
      });
      this.logger.log('✅ Test email sent for connection verification');
      return true;
    } catch (error) {
      this.logger.error('❌ Mailer connection failed');
      this.logger.error(`Error: ${error.message}`);
      return false;
    }
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<boolean> {
    try {
      const resetUrl = `http://localhost:3000/auth/reset-password?token=${token}`;
      
      await this.mailerService.sendMail({
        to: email,
        subject: 'Reset Your Password - Fresh Cart',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #4CAF50;">Fresh Cart</h1>
            <h2>Password Reset Request</h2>
            <p>Hello!</p>
            <p>We received a request to reset your password for your Fresh Cart account.</p>
            <p>Click the button below to reset your password:</p>
            <a href="${resetUrl}" style="background: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Reset Password</a>
            <p>Or copy this link: ${resetUrl}</p>
            <p><strong>This link expires in 5 minutes.</strong></p>
            <p>If you didn't request this, please ignore this email.</p>
            <hr>
            <p>Best regards,<br>The Fresh Cart Team</p>
          </div>
        `,
      });

      this.logger.log(`✅ Password reset email sent to: ${email}`);
      return true;
    } catch (error) {
      this.logger.error('❌ Failed to send password reset email');
      this.logger.error(`Error: ${error.message}`);
      return false;
    }
  }

  async sendWelcomeEmail(email: string, firstName: string): Promise<boolean> {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Welcome to Fresh Cart! 🎉',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #4CAF50;">Welcome to Fresh Cart!</h1>
            <h2>Hello ${firstName}! 👋</h2>
            <p>Thank you for joining Fresh Cart - your one-stop destination for fresh groceries!</p>
            
            <div style="background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3>🚀 Get Started:</h3>
              <ul>
                <li>Browse fresh products</li>
                <li>Enjoy fast delivery</li>
                <li>Get member discounts</li>
                <li>Track orders in real-time</li>
              </ul>
            </div>
            
            <a href="http://localhost:3000/auth/signin" style="background: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Start Shopping Now</a>
            
            <hr>
            <p>Happy shopping!<br><strong>The Fresh Cart Team</strong></p>
          </div>
        `,
      });

      this.logger.log(`✅ Welcome email sent to: ${email}`);
      return true;
    } catch (error) {
      this.logger.error('❌ Failed to send welcome email');
      this.logger.error(`Error: ${error.message}`);
      return false;
    }
  }
}