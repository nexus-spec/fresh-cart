// src/mail/mail.module.ts - FIXED VERSION
import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';

@Module({
  imports: [
    MailerModule.forRoot({
      transport: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: 'jakinorymnexus@gmail.com',
          pass: 'molbhiuhponbhmit',
        },
      },
      defaults: {
        from: '"Fresh Cart" <jakinorymnexus@gmail.com>',
      },
    }),
  ],
  controllers: [MailController],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}