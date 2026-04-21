import { z } from 'zod';

export const whatsappNumberSchema = z
  .string()
  .regex(/^(\+92|0)?3[0-9]{9}$/, 'Enter a valid Pakistani mobile number')
  .optional()
  .or(z.literal(''));

/**
 * Login form validation schema.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Registration form validation schema.
 * Includes username with alphanumeric + underscore constraint.
 */
export const registerSchema = z
  .object({
    display_name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(30, 'Name must be 30 characters or less'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be 30 characters or less')
      .regex(
        /^[a-zA-Z0-9_]+$/,
        'Username can only contain letters, numbers and underscores',
      ),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirm_password: z
      .string()
      .min(1, 'Please confirm your password'),
    whatsapp_number: whatsappNumberSchema,
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

/**
 * OTP verification schema — exactly 6 digits.
 */
export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'Enter the 6-digit code from your email')
    .regex(/^[0-9]{6}$/, 'Enter the 6-digit code from your email'),
});

export type OTPFormData = z.infer<typeof otpSchema>;
