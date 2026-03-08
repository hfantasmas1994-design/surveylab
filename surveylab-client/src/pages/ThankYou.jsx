import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CheckCircle2, Home, Heart, Sparkles, PartyPopper } from 'lucide-react';

export default function ThankYou() {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-primary-50/30 to-slate-50 p-4 relative overflow-hidden">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(60)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 3}s`,
              }}
            >
              <div
                className="w-3 h-3 rounded-sm"
                style={{
                  backgroundColor: ['#38a89e', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#06b6d4'][Math.floor(Math.random() * 6)],
                  transform: `rotate(${Math.random() * 360}deg)`,
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="card text-center max-w-md w-full animate-scale-bounce relative shadow-xl">
        {/* Success Icon */}
        <div className="relative mb-8">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-emerald-500 to-teal-400 rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/30">
            <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={2.5} />
          </div>
          <div className="absolute inset-0 w-24 h-24 mx-auto rounded-full bg-emerald-500/20 animate-ping" />
          <div className="absolute -top-2 -right-2">
            <PartyPopper className="w-8 h-8 text-amber-500 animate-bounce-gentle" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
          ¡Gracias por participar!
        </h1>
        <p className="text-slate-500 text-lg mb-8 leading-relaxed">
          Tu respuesta ha sido registrada exitosamente.
          <br />
          <span className="inline-flex items-center gap-1 text-primary-600 font-medium mt-1">
            <Heart className="w-4 h-4 text-red-500" fill="currentColor" />
            Apreciamos tu colaboracion
          </span>
        </p>

        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 mb-8 border border-emerald-100">
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-emerald-700 font-medium">Respuesta enviada correctamente</span>
          </div>
        </div>

        <Link
          to="/"
          className="btn-primary inline-flex px-8"
        >
          <Home className="w-5 h-5" />
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
}
