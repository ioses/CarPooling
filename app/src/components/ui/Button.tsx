'use client';

import React, { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            children,
            variant = 'primary',
            size = 'md',
            isLoading = false,
            leftIcon,
            rightIcon,
            className = '',
            disabled,
            ...props
        },
        ref
    ) => {
        const baseStyles = `
      inline-flex items-center justify-center font-medium rounded-lg
      transition-all duration-200 ease-in-out
      focus:outline-none focus:ring-2 focus:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
    `;

        const variantStyles = {
            primary: `
        bg-[var(--color-primary-500)] text-white
        hover:bg-[var(--color-primary-600)]
        focus:ring-[var(--color-primary-500)]
        active:bg-[var(--color-primary-700)]
      `,
            secondary: `
        bg-[var(--color-gray-100)] text-[var(--color-gray-800)]
        hover:bg-[var(--color-gray-200)]
        focus:ring-[var(--color-gray-400)]
        active:bg-[var(--color-gray-300)]
      `,
            ghost: `
        bg-transparent text-[var(--color-gray-700)]
        hover:bg-[var(--color-gray-100)]
        focus:ring-[var(--color-gray-400)]
      `,
            danger: `
        bg-[var(--color-danger-500)] text-white
        hover:bg-red-600
        focus:ring-[var(--color-danger-500)]
      `,
            success: `
        bg-[var(--color-success-500)] text-white
        hover:bg-green-600
        focus:ring-[var(--color-success-500)]
      `,
        };

        const sizeStyles = {
            sm: 'px-3 py-1.5 text-sm gap-1.5',
            md: 'px-4 py-2 text-base gap-2',
            lg: 'px-6 py-3 text-lg gap-2.5',
        };

        return (
            <button
                ref={ref}
                className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading ? (
                    <svg
                        className="animate-spin h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        />
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                    </svg>
                ) : (
                    leftIcon
                )}
                {children}
                {rightIcon}
            </button>
        );
    }
);

Button.displayName = 'Button';

export default Button;
