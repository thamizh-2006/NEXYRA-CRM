import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import nodemailer, { Transporter } from 'nodemailer';
import { z } from 'zod';
import { generateToken } from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['ADMIN', 'MANAGER', 'SALES_REP']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const verifyResetCodeSchema = forgotPasswordSchema.extend({
  code: z.string().regex(/^\d{6}$/, 'Verification code must be 6 digits'),
});

const resetPasswordSchema = verifyResetCodeSchema.extend({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

const hashResetCode = (code: string) => crypto.createHash('sha256').update(code).digest('hex');

let mailTransport: Transporter | null = null;

const createMailTransport = () => {
  if (mailTransport) return mailTransport;

  const host = process.env.SMTP_HOST;
  if (!host) {
    throw new Error('SMTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM.');
  }

  mailTransport = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    pool: true,
    maxConnections: 3,
    maxMessages: 100,
    connectionTimeout: 10000,
    socketTimeout: 10000,
    auth: process.env.SMTP_USER && process.env.SMTP_PASSWORD
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
      : undefined,
  });

  return mailTransport;
};

export const requestPasswordReset = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, name: true, isActive: true } });

    if (user?.isActive) {
      const code = crypto.randomInt(100000, 1000000).toString();
      const codeHash = hashResetCode(code);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.passwordResetCode.deleteMany({ where: { userId: user.id } });
      await prisma.passwordResetCode.create({ data: { userId: user.id, codeHash, expiresAt } });

      await createMailTransport().sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER || '',
        to: user.email,
        subject: 'Your NEXYRA CRM password reset code',
        text: `Hi ${user.name},\n\nYour NEXYRA CRM password reset code is:\n\n${code}\n\nThis code expires in 10 minutes.\n\nIf you did not request this, you can safely ignore this email.`,
        html: `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#172033;">
            <tr>
              <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;">
                  <tr>
                    <td style="padding:24px 32px;border-top:4px solid #2563eb;border-bottom:1px solid #eef2f7;font-size:19px;font-weight:700;color:#1d4ed8;">NEXYRA CRM</td>
                  </tr>
                  <tr>
                    <td style="padding:32px;">
                      <p style="margin:0 0 20px;font-size:21px;line-height:28px;font-weight:600;color:#172033;">Password reset code</p>
                      <p style="margin:0 0 24px;font-size:15px;line-height:24px;color:#475569;">Hello ${user.name},</p>
                      <p style="margin:0 0 24px;font-size:15px;line-height:24px;color:#475569;">Use the following code to reset your password:</p>
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:#f8fafc;border:1px solid #cbd5e1;">
                        <tr>
                          <td align="center" style="padding:22px;font-size:32px;line-height:40px;font-weight:700;letter-spacing:8px;color:#1d4ed8;user-select:all;">${code}</td>
                        </tr>
                      </table>
                      <p style="margin:0 0 16px;font-size:14px;line-height:21px;color:#475569;">This code expires in <strong>10 minutes</strong>.</p>
                      <p style="margin:0;font-size:14px;line-height:21px;color:#64748b;">If you did not request a password reset, you can ignore this email.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px 32px;background:#f8fafc;border-top:1px solid #eef2f7;font-size:12px;line-height:18px;color:#64748b;">NEXYRA CRM Security</td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        `,
      });
    }

    res.json({ success: true, message: 'If an account exists for that email, a verification code has been sent.' });
  } catch (error) {
    const mailError = error as Error & { code?: string };
    if (mailError.message.startsWith('SMTP is not configured') || ['ECONNREFUSED', 'ETIMEDOUT', 'ESOCKET'].includes(mailError.code || '')) {
      next(new AppError('Password reset email service is unavailable. Check the SMTP configuration.', 503));
      return;
    }
    next(error);
  }
};

export const verifyPasswordResetCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, code } = verifyResetCodeSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, isActive: true } });
    const resetCode = user
      ? await prisma.passwordResetCode.findFirst({ where: { userId: user.id, codeHash: hashResetCode(code) } })
      : null;

    if (!user?.isActive || !resetCode || resetCode.expiresAt <= new Date()) {
      res.status(400).json({ success: false, message: 'The verification code is invalid or expired.' });
      return;
    }

    res.json({ success: true, message: 'Verification code accepted.' });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, code, newPassword } = resetPasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, isActive: true } });
    const resetCode = user
      ? await prisma.passwordResetCode.findFirst({ where: { userId: user.id, codeHash: hashResetCode(code) } })
      : null;

    if (!user?.isActive || !resetCode || resetCode.expiresAt <= new Date()) {
      res.status(400).json({ success: false, message: 'The verification code is invalid or expired.' });
      return;
    }

    const password = await bcrypt.hash(newPassword, 12);
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { password } }),
      prisma.passwordResetCode.deleteMany({ where: { userId: user.id } }),
    ]);

    res.json({ success: true, message: 'Password reset successfully.' });
  } catch (error) {
    next(error);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'User with this email already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role || 'SALES_REP',
      },
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    });

    const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.name });

    res.status(201).json({ success: true, data: { user, token } });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true, name: true, email: true, password: true, role: true, isActive: true, avatar: true, phone: true, createdAt: true },
    });

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    if (!user.isActive) {
      res.status(401).json({ success: false, message: 'Your account has been deactivated' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.name });

    const { password: _pw, ...userWithoutPassword } = user;

    res.json({ success: true, data: { user: userWithoutPassword, token } });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request & { user?: { id: string } }, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, name: true, email: true, role: true, isActive: true, avatar: true, phone: true, createdAt: true, updatedAt: true },
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: Request & { user?: { id: string } }, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword || newPassword.length < 8) {
      res.status(400).json({ success: false, message: 'Invalid password data' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      res.status(401).json({ success: false, message: 'Current password is incorrect' });
      return;
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: req.user!.id }, data: { password: hashed } });

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

