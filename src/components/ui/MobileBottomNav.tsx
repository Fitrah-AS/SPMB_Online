import React, { useId } from 'react';
import { motion } from 'motion/react';

export interface BottomNavItem {
  id: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  active?: boolean;
  href?: string;
}

interface MobileBottomNavProps {
  leftItems: BottomNavItem[];
  centerItem: BottomNavItem;
  rightItems: BottomNavItem[];
  breakpoint?: 'sm' | 'md' | 'lg';
  ariaLabel?: string;
}

export function MobileBottomNav({
  leftItems,
  centerItem,
  rightItems,
  breakpoint = 'sm',
  ariaLabel = 'Navigasi bawah mobile'
}: MobileBottomNavProps) {
  const navId = useId();
  const hideClass = breakpoint === 'sm' ? 'sm:hidden' : breakpoint === 'md' ? 'md:hidden' : 'lg:hidden';
  const items = [...leftItems, centerItem, ...rightItems];

  const renderItem = (item: BottomNavItem) => {
    const Icon = item.Icon;
    const isActive = Boolean(item.active);
    const baseClass =
      'group relative w-12 h-12 rounded-full flex items-center justify-center shrink-0 cursor-pointer select-none transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80';

    const content = (
      <>
        {isActive && (
          <motion.span
            layoutId={`mobile-nav-pill-${navId}`}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-white shadow-[0_4px_12px_rgba(15,23,42,0.18)]"
            aria-hidden="true"
          />
        )}
        <Icon
          className={`relative z-10 w-[21px] h-[21px] transition-colors duration-150 ${
            isActive ? 'text-[#1D63ED]' : 'text-white/85 group-hover:text-white'
          }`}
        />
      </>
    );

    if (item.href) {
      return (
        <a
          key={item.id}
          href={item.href}
          onClick={item.onClick}
          aria-label={item.label}
          title={item.label}
          aria-current={isActive ? 'page' : undefined}
          className={baseClass}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={item.onClick}
        aria-label={item.label}
        title={item.label}
        aria-current={isActive ? 'page' : undefined}
        className={baseClass}
      >
        {content}
      </button>
    );
  };

  return (
    <motion.nav
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className={`${hideClass} fixed bottom-3.5 inset-x-4 z-40 no-print pointer-events-none pb-[env(safe-area-inset-bottom)]`}
      aria-label={ariaLabel}
    >
      <div className="max-w-[360px] mx-auto pointer-events-auto">
        <div className="h-[60px] p-1.5 rounded-full bg-gradient-to-r from-[#1650C6] via-[#1D63ED] to-[#1650C6] shadow-[0_12px_28px_-6px_rgba(29,99,237,0.48),0_4px_12px_rgba(15,23,42,0.18)] ring-1 ring-white/20 flex items-center justify-between">
          {items.map(renderItem)}
        </div>
      </div>
    </motion.nav>
  );
}
