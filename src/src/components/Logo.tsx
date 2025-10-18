'use client';

import Image from 'next/image';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const Logo = ({ size = 'md', showText = true, className = '' }: LogoProps) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  return (
    <div className={`flex items-center ${className}`}>
      <div className={`${sizeClasses[size]} relative mr-3`}>
        <Image
          src="/images/strathmore-logo.png"
          alt="Strathmore University Logo"
          fill
          className="object-contain"
          onError={(e) => {
            // Fallback to a styled placeholder if logo image fails to load
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            const parent = target.parentElement;
            if (parent) {
              parent.innerHTML = `
                <div class="w-full h-full bg-gradient-to-br from-blue-600 to-red-600 rounded-full flex items-center justify-center">
                  <span class="text-white font-bold text-xs">SU</span>
                </div>
              `;
            }
          }}
        />
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold text-su-blue ${textSizeClasses[size]}`}>
            Strathmore University
          </span>
          <span className={`text-su-red text-xs font-medium`}>
            Mental Health Initiative
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;