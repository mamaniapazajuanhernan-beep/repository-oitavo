import React from 'react';
import * as Icons from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function CategoryIcon({ name, className = '', size = 20 }: CategoryIconProps) {
  // Safe lookup for Lucide icons
  const LucideIcon = (Icons as any)[name];
  
  if (!LucideIcon) {
    // Fallback icon
    return <Icons.HelpCircle className={className} size={size} />;
  }

  return <LucideIcon className={className} size={size} />;
}
