'use client';

import React from 'react';
import { m, useReducedMotion } from 'framer-motion';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;  // Delay in seconds
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  duration?: number;  // Duration in seconds
  className?: string;
  once?: boolean;  // Whether to animate only once
}

const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 0.5,
  className = '',
}) => {
  const reducedMotion = useReducedMotion();
  // Simple fade-in animation without scroll detection
  return (
    <m.div
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: reducedMotion ? 0 : duration,
        delay: reducedMotion ? 0 : delay,
        ease: 'easeOut'
      }}
      className={className}
    >
      {children}
    </m.div>
  );
};

export default FadeIn;
