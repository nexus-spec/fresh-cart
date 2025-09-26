// src/auth/auth.controller.ts - UPDATED
import { Controller, Post, Body, Get, Query, Render } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { RequestResetDto, ResetPasswordDto } from './dto/reset-password.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // GET endpoints for pages
  @Get('signin')
  @Render('signin')
  getSigninPage() {
    return { title: 'Sign In - Fresh Cart' };
  }

  @Get('signup')
  @Render('signup')
  getSignupPage() {
    return { title: 'Sign Up - Fresh Cart' };
  }

  @Get('reset-password')
  @Render('reset-password')
  getResetPasswordPage(@Query('token') token: string) {
    return { token, title: 'Reset Password - Fresh Cart' };
  }
  @Get('request-reset-page')
@Render('request-reset')
getRequestResetPage() {
    return { title: 'Request Password Reset - Fresh Cart' };
}

  // POST endpoints for form submissions
  @Post('signup')
  async signUp(@Body() signUpDto: SignUpDto) {
    return this.authService.signUp(signUpDto);
  }

  @Post('signin')
  async signIn(@Body() signInDto: SignInDto) {
    return this.authService.signIn(signInDto);
  }

  @Post('request-reset')
  async requestReset(@Body() requestResetDto: RequestResetDto) {
    return this.authService.requestReset(requestResetDto);
  }

  @Post('reset-password')
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @Post('validate-reset-token')
  async validateResetToken(@Body() body: { token: string }) {
    const result = await this.authService.validateResetToken(body.token);
    return result;
  }
}