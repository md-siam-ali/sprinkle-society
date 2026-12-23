import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EditorialImage } from './EditorialImage';
import { LUXURY_EASE } from './MotionPrimitives';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image: string;
  imagePosition?: string;
  breadcrumbs?: BreadcrumbItem[];
  align?: 'left' | 'center';
  compact?: boolean;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  eyebrow,
  title,
  subtitle,
  image,
  imagePosition = 'object-[center_25%]',
  breadcrumbs,
  align = 'left',
  compact = false,
  rightSlot,
  children,
}) => {
  const isCentered = align === 'center';

  return (
    <section
      className={`relative overflow-hidden bg-[#1A1A1A] border-b border-[#F1E3E6] flex items-center ${
        compact
          ? 'min-h-[210px] sm:min-h-[240px]'
          : 'min-h-[290px] sm:min-h-[340px] lg:min-h-[380px]'
      }`}
    >
      {/* Full-Bleed Background Image */}
      <motion.div
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.2, ease: LUXURY_EASE }}
        className="absolute inset-0"
      >
        <EditorialImage
          src={image}
          alt={title}
          className={`w-full h-full object-cover ${imagePosition}`}
        />
      </motion.div>

      {/* Editorial Gradient Scrim */}
      <div
        className={
          isCentered
            ? 'absolute inset-0 bg-gradient-to-b from-[#1A1A1A]/65 via-[#1A1A1A]/55 to-[#1A1A1A]/70'
            : 'absolute inset-0 bg-gradient-to-r from-[#1A1A1A]/80 via-[#1A1A1A]/50 to-[#1A1A1A]/20'
        }
      />

      {/* Content */}
      <div
        className={`relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 ${
          compact ? 'py-9 sm:py-11' : 'py-12 sm:py-16'
        }`}
      >
        <div
          className={
            rightSlot
              ? 'flex flex-col sm:flex-row sm:items-end justify-between gap-5'
              : isCentered
                ? 'text-center max-w-3xl mx-auto'
                : 'max-w-3xl'
          }
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: LUXURY_EASE }}
          >
            {breadcrumbs && breadcrumbs.length > 0 && (
              <nav
                aria-label="Breadcrumb"
                className={`text-xs text-white/80 mb-3 flex flex-wrap items-center gap-2 ${
                  isCentered ? 'justify-center' : ''
                }`}
              >
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={crumb.label}>
                    {idx > 0 && <span className="text-white/50">/</span>}
                    {crumb.to ? (
                      <Link to={crumb.to} className="hover:text-white transition-colors">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-white font-medium">{crumb.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            )}

            {eyebrow && (
              <p className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#F1E3E6] font-medium">
                {eyebrow}
              </p>
            )}

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white mt-2 leading-tight">
              {title}
            </h1>

            {subtitle && (
              <p
                className={`text-sm sm:text-base text-white/85 mt-3 leading-relaxed ${
                  isCentered ? 'max-w-2xl mx-auto' : 'max-w-2xl'
                }`}
              >
                {subtitle}
              </p>
            )}

            {children && <div className="mt-6">{children}</div>}
          </motion.div>

          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      </div>
    </section>
  );
};
