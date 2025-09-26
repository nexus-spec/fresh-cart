// src/mail/mail.controller.ts - UPDATE TEST TO USE SECURE TOKEN
import { Controller, Post, Body, Get } from '@nestjs/common';
import * as crypto from 'crypto';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post('test-connection')
  async testConnection() {
    const success = await this.mailService.testConnection();
    return { 
      message: success ? 'Connection test successful' : 'Connection test failed',
      success 
    };
  }

  @Post('test-reset')
  async testResetEmail(@Body() body: { email: string }) {
    // Use secure random token instead of "123456"
    const secureToken = crypto.randomBytes(32).toString('hex');
    const success = await this.mailService.sendPasswordResetEmail(
      body.email, 
      secureToken // Use secure token
    );
    return { 
      message: success ? 'Test reset email sent successfully' : 'Failed to send test email',
      token: secureToken // Return the token for testing
    };
  }

  @Post('test-welcome')
  async testWelcomeEmail(@Body() body: { email: string; firstName: string }) {
    const success = await this.mailService.sendWelcomeEmail(
      body.email, 
      body.firstName
    );
    return { 
      message: success ? 'Welcome email sent successfully' : 'Failed to send welcome email',
      success 
    };
  }

  @Get('status')
  getMailStatus() {
    return {
      service: 'Mail Service',
      status: 'Active',
      provider: 'Gmail SMTP',
      host: 'smtp.gmail.com',
      username: 'jakinorymnexus@gmail.com',
    };
  }
}