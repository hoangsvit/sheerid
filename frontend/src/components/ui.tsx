import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const buttonVariants = cva('', {
  variants: { variant: { primary: 'primary', secondary: 'secondary', link: '' } },
  defaultVariants: { variant: 'secondary' },
});

type ButtonProps = React.ComponentPropsWithoutRef<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ asChild, variant, className, type, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button';
  return <Component className={cn(buttonVariants({ variant }), className)} {...(!asChild ? { type: type ?? 'button' } : {})} {...props} />;
}

export function Input(props: React.ComponentPropsWithoutRef<'input'>) {
  return <input {...props} className={cn('w-full min-w-0', props.className)} />;
}

export function Badge({ className, ...props }: React.ComponentPropsWithoutRef<'span'>) {
  return <span className={cn('badge', className)} {...props} />;
}

type CardProps = React.ComponentPropsWithoutRef<'section'> & { as?: 'section' | 'aside' };

export function Card({ as: Component = 'section', className, ...props }: CardProps) {
  return <Component className={cn('card', className)} {...props} />;
}
