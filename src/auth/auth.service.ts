import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { RequestResetDto, ResetPasswordDto } from './dto/reset-password.dto';
import * as crypto from 'crypto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async signUp(signUpDto: SignUpDto): Promise<{ token: string; user: any; message: string }> {
    const { firstName, lastName, email, password } = signUpDto;

    console.log('🔧 [DEBUG] Signing up user:', email);

    const userExists = await this.userRepository.findOne({ where: { email } });
    if (userExists) {
      console.log('❌ [DEBUG] Email already exists:', email);
      throw new BadRequestException('Email already exists');
    }

    const user = this.userRepository.create({
      firstName,
      lastName,
      email,
      password,
    });

    await this.userRepository.save(user);
    console.log('✅ [DEBUG] User saved:', user.email);

    // Send welcome email asynchronously
    this.mailService.sendWelcomeEmail(email, firstName)
      .then(success => {
        if (success) {
          console.log(`✅ Welcome email sent to ${email}`);
        } else {
          console.log(`❌ Failed to send welcome email to ${email}`);
        }
      })
      .catch(error => {
        console.error(`❌ Error sending welcome email: ${error.message}`);
      });

    const token = this.jwtService.sign({ id: user.id });

    const { password: _, ...userWithoutPassword } = user;

    return {
      token,
      user: userWithoutPassword,
      message: 'Account created successfully'
    };
  }

  async signIn(signInDto: SignInDto): Promise<{ token: string; user: any }> {
    const { email, password } = signInDto;

    console.log('🔧 [DEBUG] Signing in user:', email);

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      console.log('❌ [DEBUG] User not found:', email);
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordMatched = await user.validatePassword(password);
    if (!isPasswordMatched) {
      console.log('❌ [DEBUG] Password mismatch for user:', email);
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = this.jwtService.sign({ id: user.id });

    const { password: _, ...userWithoutPassword } = user;

    return {
      token,
      user: userWithoutPassword
    };
  }

  async requestReset(requestResetDto: RequestResetDto): Promise<{ message: string }> {
    const { email } = requestResetDto;

    console.log('🔧 [DEBUG] Requesting password reset for:', email);

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      console.log('🔧 [DEBUG] User not found for email:', email);
      // Always respond with same message for security reasons
      return { message: 'If the email exists, a reset link has been sent to your email.' };
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    console.log('🔧 [DEBUG] Generated token:', resetToken);
    console.log('🔧 [DEBUG] Token expires at:', resetTokenExpiry);

    // Update user using repository update method
    await this.userRepository.update(user.id, {
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetTokenExpiry,
    });

    // Verify the token was saved by retrieving the user again
    const updatedUser = await this.userRepository.findOne({ where: { id: user.id } });
    console.log('🔧 [DEBUG] Updated user token:', updatedUser?.resetPasswordToken);
    console.log('🔧 [DEBUG] Updated user expiry:', updatedUser?.resetPasswordExpires);

    if (!updatedUser?.resetPasswordToken) {
      console.error('❌ [DEBUG] Token was not saved to database!');
      throw new BadRequestException('Failed to generate reset token');
    }

    // Send reset email
    await this.mailService.sendPasswordResetEmail(email, resetToken);

    return { message: 'Password reset link has been sent to your email. It expires in 5 minutes.' };
  }

  async validateResetToken(token: string): Promise<{ valid: boolean; email?: string }> {
    console.log('🔧 [DEBUG] Validating token:', token);
    console.log('🔧 [DEBUG] Current time:', new Date());

    if (!token || token.trim() === '') {
      return { valid: false };
    }

    const user = await this.userRepository.findOne({
      where: {
        resetPasswordToken: token.trim(),
        resetPasswordExpires: MoreThan(new Date()),
      },
    });

    console.log('🔧 [DEBUG] User found:', user ? user.email : 'None');
    console.log('🔧 [DEBUG] Token valid:', !!user);

    return { valid: !!user, email: user?.email };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{ message: string }> {
    const { token, newPassword } = resetPasswordDto;

    console.log('🔧 [DEBUG] Resetting password with token:', token);

    const user = await this.userRepository.findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: MoreThan(new Date()),
      },
    });

    if (!user) {
      console.log('❌ [DEBUG] Invalid or expired token');
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Update password and clear reset token and expiry
    await this.userRepository.update(user.id, {
      password: newPassword,
      resetPasswordToken: null as any,
      resetPasswordExpires: null as any,
    });

    console.log('✅ [DEBUG] Password reset successful for user:', user.email);

    return { message: 'Password reset successfully. You can now login with your new password.' };
  }
}
