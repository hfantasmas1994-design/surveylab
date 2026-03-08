import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight,
  BarChart3, Shield, Sparkles, Loader2
} from 'lucide-react';
import { redirectToGitHub } from '../utils/github';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function GoogleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

function GitHubIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const { login, updateUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('¡Bienvenido de nuevo!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al iniciar sesion');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!GOOGLE_CLIENT_ID) {
      toast.error('Google OAuth no esta configurado');
      return;
    }
    setSocialLoading('google');
    try {
      const client = window.google?.accounts?.id;
      if (!client) {
        toast.error('Google SDK no disponible');
        setSocialLoading(null);
        return;
      }
      client.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          try {
            const res = await authAPI.googleAuth({ credential: response.credential });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            updateUser(res.data.user);
            toast.success('¡Bienvenido!');
            navigate('/dashboard');
          } catch (err) {
            toast.error('Error con Google');
          } finally {
            setSocialLoading(null);
          }
        }
      });
      client.prompt();
    } catch {
      toast.error('Error al iniciar con Google');
      setSocialLoading(null);
    }
  };

  const handleGithubLogin = () => {
    const url = redirectToGitHub();
    if (!url) {
      toast.error('GitHub OAuth no esta configurado');
      return;
    }
    setSocialLoading('github');
    window.location.href = url;
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-8 group">
              <img src="/logo.png" alt="SurveyLab" className="h-16 w-auto object-contain group-hover:scale-105 transition-transform duration-300" />
            </Link>
            <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">
              Bienvenido de nuevo
            </h1>
            <p className="text-slate-500">
              Ingresa tus credenciales para continuar
            </p>
          </div>

          {/* Social Login Buttons */}
          <div className="space-y-3 mb-6">
            <button
              onClick={handleGoogleLogin}
              disabled={socialLoading === 'google'}
              className="btn-google w-full py-3"
            >
              {socialLoading === 'google' ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <GoogleIcon className="w-5 h-5" />
              )}
              Continuar con Google
            </button>
            <button
              onClick={handleGithubLogin}
              disabled={socialLoading === 'github'}
              className="btn-github w-full py-3"
            >
              {socialLoading === 'github' ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <GitHubIcon className="w-5 h-5" />
              )}
              Continuar con GitHub
            </button>
          </div>

          <div className="divider-with-text">
            <span>o con tu email</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 mt-6">
            <div className="form-group">
              <label htmlFor="email" className="label">
                Correo electronico
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  required
                  className="input-with-icon"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                />
                <Mail className="input-icon" />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="label">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input pl-11 pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <Lock className="input-icon" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Iniciando sesion...
                </>
              ) : (
                <>
                  Iniciar Sesion
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-slate-500">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="font-bold text-primary-600 hover:text-primary-500 transition-colors">
              Registrate gratis
            </Link>
          </p>
        </div>
      </div>

      {/* Right Panel - Branding */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary-600 via-cyan-600 to-violet-700 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, white 2px, transparent 0)`,
            backgroundSize: '50px 50px'
          }} />
        </div>
        <div className="absolute top-20 right-20 w-64 h-64 bg-white/10 rounded-full filter blur-3xl" />
        <div className="absolute bottom-20 left-20 w-48 h-48 bg-white/5 rounded-full filter blur-2xl" />

        <div className="relative text-center text-white max-w-lg">
          <div className="w-20 h-20 bg-white/10 backdrop-blur rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/10">
            <BarChart3 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black mb-4 tracking-tight">
            Analisis estadistico integrado
          </h2>
          <p className="text-primary-100 text-lg leading-relaxed mb-12">
            Calcula el Alfa de Cronbach, realiza analisis factorial y valida tus instrumentos directamente en la plataforma.
          </p>

          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: BarChart3, text: 'Cronbach α', value: '0.85+' },
              { icon: Shield, text: 'KMO Test', value: '>0.70' },
              { icon: Sparkles, text: 'Varimax', value: 'PCA' },
            ].map((item) => (
              <div key={item.text} className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10 hover:bg-white/15 transition-colors">
                <item.icon className="w-6 h-6 mx-auto mb-2 text-primary-200" />
                <div className="text-lg font-bold">{item.value}</div>
                <p className="text-xs mt-1 text-primary-200">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
