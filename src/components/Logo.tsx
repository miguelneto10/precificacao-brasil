
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const Logo: React.FC<LogoProps> = ({ className, size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-6',
    md: 'h-8',
    lg: 'h-12',
  };

  return (
    <div className={cn('flex items-center', className)}>
      <img 
        src="/lovable-uploads/a430f6f8-f643-4aa8-9794-0727fdc5ee96.png" 
        alt="Ambipar Logo" 
        className={cn('h-full w-auto', sizeClasses[size])}
      />
    </div>
  );
};

export default Logo;
