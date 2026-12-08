import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="8" fill="#155E3D" />
    <path
      d="M8.5 16.5C8.5 20.6421 11.8579 24 16 24C20.1421 24 23.5 20.6421 23.5 16.5H8.5Z"
      fill="#FAF9F5"
    />
    <path
      d="M16 14.5C16 10.9101 18.9101 8 22.5 8C22.5 11.5899 19.5899 14.5 16 14.5Z"
      fill="#86EFAC"
    />
    <path
      d="M15 14.5C15 11.7386 12.7614 9.5 10 9.5C10 12.2614 12.2386 14.5 15 14.5Z"
      fill="#FAF9F5"
      fillOpacity="0.85"
    />
  </svg>
);
