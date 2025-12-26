import { z } from 'zod';
import validator from 'validator';
import xss from 'xss';

// Password requirements: 8+ chars, uppercase, lowercase, number, special char
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// Sanitize string input
export const sanitizeString = (input: string): string => {
  return xss(validator.trim(input));
};

// Signup validation schema
export const signupSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .transform((val) => validator.normalizeEmail(val) || val),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      passwordRegex,
      'Password must contain uppercase, lowercase, number, and special character'
    ),
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .transform(sanitizeString)
    .optional(),
  referralCode: z.string().optional(),
});

// Login validation schema
export const loginSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .transform((val) => validator.normalizeEmail(val) || val),
  password: z.string().min(1, 'Password is required'),
});

// Video generation schema
export const videoGenerationSchema = z.object({
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters')
    .max(2000, 'Prompt must be less than 2000 characters')
    .transform(sanitizeString),
  platform: z.enum(['youtube', 'tiktok', 'instagram', 'twitter', 'linkedin']),
});

// Code generation schema
export const codeGenerationSchema = z.object({
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters')
    .max(5000, 'Prompt must be less than 5000 characters')
    .transform(sanitizeString),
  language: z.string().optional(),
});

// Prompt optimization schema
export const promptOptimizationSchema = z.object({
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters')
    .max(10000, 'Prompt must be less than 10000 characters'),
});

// Content creation schema
export const contentCreationSchema = z.object({
  topic: z
    .string()
    .min(3, 'Topic must be at least 3 characters')
    .max(200, 'Topic must be less than 200 characters')
    .transform(sanitizeString),
  platform: z.enum(['blog', 'twitter', 'linkedin', 'newsletter', 'podcast']),
  tone: z.enum(['professional', 'casual', 'formal', 'friendly']).optional(),
  length: z.enum(['short', 'medium', 'long']).optional(),
});

// Credit purchase schema
export const creditPurchaseSchema = z.object({
  package: z.enum(['100', '500', '1000']),
});

// Project creation schema
export const projectSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .transform(sanitizeString),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .transform(sanitizeString)
    .optional(),
  type: z.enum(['code', 'content', 'marketing', 'video', 'other']),
});

// Referral tracking schema
export const referralTrackSchema = z.object({
  code: z.string().min(1, 'Referral code is required'),
  event: z.enum(['click', 'conversion']),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

// Type exports
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VideoGenerationInput = z.infer<typeof videoGenerationSchema>;
export type CodeGenerationInput = z.infer<typeof codeGenerationSchema>;
export type PromptOptimizationInput = z.infer<typeof promptOptimizationSchema>;
export type ContentCreationInput = z.infer<typeof contentCreationSchema>;
export type CreditPurchaseInput = z.infer<typeof creditPurchaseSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type ReferralTrackInput = z.infer<typeof referralTrackSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
