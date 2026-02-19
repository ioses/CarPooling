'use client';

import React from 'react';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
    size?: 'sm' | 'md';
    dot?: boolean;
}

export default function Badge({
    children,
    variant = 'default',
    size = 'md',
    dot = false,
}: BadgeProps) {
    const variantStyles = {
        default: 'bg-[var(--color-gray-100)] text-[var(--color-gray-700)]',
        primary: 'bg-[var(--color-primary-100)] text-[var(--color-primary-700)]',
        success: 'bg-[var(--color-success-100)] text-green-700',
        warning: 'bg-[var(--color-warning-100)] text-amber-700',
        danger: 'bg-[var(--color-danger-100)] text-red-700',
        info: 'bg-blue-100 text-blue-700',
    };

    const sizeStyles = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-2.5 py-1 text-sm',
    };

    const dotColors = {
        default: 'bg-[var(--color-gray-500)]',
        primary: 'bg-[var(--color-primary-500)]',
        success: 'bg-[var(--color-success-500)]',
        warning: 'bg-[var(--color-warning-500)]',
        danger: 'bg-[var(--color-danger-500)]',
        info: 'bg-blue-500',
    };

    return (
        <span
            className={`
        inline-flex items-center gap-1.5 font-medium rounded-full
        ${variantStyles[variant]}
        ${sizeStyles[size]}
      `}
        >
            {dot && (
                <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />
            )}
            {children}
        </span>
    );
}
