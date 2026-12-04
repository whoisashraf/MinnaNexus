import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const PLAYFUL_EASE: [number, number, number, number] = [0.34, 1.56, 0.64, 1];
export const EXIT_EASE: [number, number, number, number] = [0.4, 0, 1, 1];

export const SparkleGlyph: React.FC<{
  size?: number;
  color?: 'blue' | 'ink' | 'gold' | 'white';
  className?: string;
  delay?: number;
}> = ({ size = 20, color = 'blue', className = '', delay = 0 }) => {
  const fill =
    color === 'blue'
      ? '#445ee9'
      : color === 'gold'
        ? '#d5a236'
        : color === 'white'
          ? '#fefefe'
          : '#25221c';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ animationDelay: `${delay}s` }}
      className={`animate-sparkle pointer-events-none select-none ${className}`}
    >
      <path
        d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
        fill={fill}
      />
    </svg>
  );
};

export const ThinArrow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className={`transition-transform duration-200 ease-out group-hover:translate-x-1 ${className}`}
  >
    <path
      d="M4 10H16M16 10L11 5M16 10L11 15"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PosterButton: React.FC<{
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  showArrow?: boolean;
  className?: string;
}> = ({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  disabled = false,
  showArrow = true,
  className = '',
}) => {
  const reduced = useReducedMotion();

  const variantClasses =
    variant === 'primary'
      ? 'h-14 md:h-[81px] px-7 md:px-10 bg-[#1c1c1c] text-[#fefefe] hover:bg-[#d5a236] hover:text-[#25221c] border border-[#25221c]'
      : variant === 'secondary'
        ? 'h-14 md:h-[81px] px-7 md:px-10 bg-[#d5a236] text-[#25221c] hover:bg-[#1c1c1c] hover:text-[#fefefe] border border-[#25221c]'
        : 'h-[44px] px-5 bg-transparent text-[var(--ink)] border-[1.5px] border-[var(--ink-border)] hover:bg-[#d5a236] hover:text-[#25221c] hover:border-[#25221c]';

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={reduced ? undefined : { scale: 1.02 }}
      whileTap={reduced ? { opacity: 0.85 } : { scaleX: 1.04, scaleY: 0.95 }}
      transition={{ duration: 0.22, ease: PLAYFUL_EASE }}
      className={`group rounded-[100px] text-[14px] uppercase tracking-[0.06em] font-semibold inline-flex items-center justify-center gap-3 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ease-out disabled:opacity-50 ${variantClasses} ${className}`}
    >
      <span>{children}</span>
      {showArrow && <ThinArrow />}
    </motion.button>
  );
};

export const StickerBadge: React.FC<{
  children: React.ReactNode;
  color?: 'coral' | 'gold' | 'blue';
  rotate?: number;
  className?: string;
}> = ({ children, color = 'coral', rotate = -6, className = '' }) => {
  const bg =
    color === 'coral'
      ? 'bg-[#e85d4a] text-[#fefefe]'
      : color === 'blue'
        ? 'bg-[#445ee9] text-[#fefefe]'
        : 'bg-[#d5a236] text-[#25221c]';

  return (
    <span
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`inline-flex items-center px-3 py-1 rounded-full border-[1.5px] border-[#25221c] text-[10px] uppercase tracking-[0.1em] font-bold whitespace-nowrap select-none ${bg} ${className}`}
    >
      {children}
    </span>
  );
};

export const EyebrowTag: React.FC<{
  children: React.ReactNode;
  fill?: 'white' | 'cream';
  className?: string;
}> = ({ children, fill = 'white', className = '' }) => (
  <span
    className={`inline-flex items-center px-[14px] py-[6px] rounded-full border border-[#25221c] text-[11px] uppercase tracking-[0.12em] font-bold text-[#25221c] whitespace-nowrap ${
      fill === 'cream' ? 'bg-[#eee1c0]' : 'bg-[#fefefe]'
    } ${className}`}
  >
    {children}
  </span>
);

export const PosterReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay, ease: PLAYFUL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
