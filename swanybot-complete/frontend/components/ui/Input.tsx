'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: 'default' | 'error' | 'success';
  label?: string;
  error?: string;
}

const variants = {
  default: 'border-gray-700 focus:border-brand-primary-500',
  error: 'border-red-500 focus:border-red-500',
  success: 'border-green-500 focus:border-green-500',
};

/**
 * Input component with variants and optional label
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'default', label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full px-4 py-2.5 rounded-lg bg-gray-800 border text-gray-100',
            'placeholder:text-gray-500',
            'focus:outline-none focus:ring-2 focus:ring-brand-primary-500/20',
            'transition-colors duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            variants[variant],
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
