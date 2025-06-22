import React from 'react';

interface MastercardLogoProps {
  size?: number;
}

export function MastercardLogo({ size = 32 }: MastercardLogoProps) {
  const width = size * 1.6; // Maintain aspect ratio
  
  return (
    <svg 
      width={width} 
      height={size} 
      viewBox="0 0 48 30" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="19" cy="15" r="9" fill="#EB001B"/>
      <circle cx="29" cy="15" r="9" fill="#F79E1B"/>
      <path 
        d="M24 8.5C21.5 10.5 20 13 20 15C20 17 21.5 19.5 24 21.5C26.5 19.5 28 17 28 15C28 13 26.5 10.5 24 8.5Z" 
        fill="#FF5F00"
      />
    </svg>
  );
}