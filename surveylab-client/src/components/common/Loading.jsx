import { Loader2 } from 'lucide-react';

export default function Loading({ message = 'Cargando...' }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center animate-fade-in">
        <div className="relative inline-flex mb-6">
          <img src="/logo.png" alt="SurveyLab" className="h-20 w-auto object-contain animate-pulse-slow" />
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md">
            <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
          </div>
        </div>
        <p className="text-slate-500 font-medium animate-pulse">{message}</p>
      </div>
    </div>
  );
}

export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
    xl: 'w-14 h-14',
  };

  return (
    <Loader2 className={`${sizes[size]} text-primary-600 animate-spin ${className}`} />
  );
}

export function LoadingOverlay({ message = 'Cargando...' }) {
  return (
    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50 rounded-2xl">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500 mt-3 font-medium">{message}</p>
      </div>
    </div>
  );
}
