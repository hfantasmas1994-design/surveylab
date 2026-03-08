import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  User, Mail, Lock, Eye, EyeOff, Building2, ArrowRight,
  ClipboardList, BarChart3, Download, CheckCircle2,
  Loader2, Sparkles, Shield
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

function PasswordStrength({ password }) {
  const getStrength = () => {
    let score = 0;
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 10;
    if (/[A-Z]/.test(password)) score += 20;
    if (/[a-z]/.test(password)) score += 15;
    if (/\d/.test(password)) score += 20;
    if (/[^A-Za-z0-9]/.test(password)) score += 10;
    return Math.min(score, 100);
  };

  const strength = getStrength();
  const getColor = () => {
    if (strength < 30) return 'bg-red-500';
    if (strength < 60) return 'bg-amber-500';
    if (strength < 80) return 'bg-blue-500';
    return 'bg-emerald-500';
  };
  const getLabel = () => {
    if (strength < 30) return 'Debil';
    if (strength < 60) return 'Regular';
    if (strength < 80) return 'Buena';
    return 'Excelente';
  };

  if (!password) return null;

  return (
    <div className="mt-2 animate-fade-in">
      <div className="flex items-center gap-2 mb-1">
        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full ${getColor()} transition-all duration-500 rounded-full`} style={{ width: `${strength}%` }} />
        </div>
        <span className="text-xs font-medium text-slate-500">{getLabel()}</span>
      </div>
    </div>
  );
}

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    institution: ''
  });
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const { register, updateUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    if (!/\d/.test(formData.password)) {
      toast.error('La contraseña debe contener al menos un numero');
      return;
    }

    setLoading(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        institution: formData.institution || undefined
      });
      toast.success('¡Cuenta creada exitosamente!');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.error ||
        error.response?.data?.errors?.[0]?.msg ||
        'Error al crear la cuenta';
      toast.error(message);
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
            toast.success('¡Cuenta creada!');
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
      toast.error('Error al registrarse con Google');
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
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary-600 via-cyan-600 to-violet-700 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, white 2px, transparent 0)`,
            backgroundSize: '50px 50px'
          }} />
        </div>
        <div className="absolute top-20 left-20 w-64 h-64 bg-white/10 rounded-full filter blur-3xl" />
        <div className="absolute bottom-20 right-20 w-48 h-48 bg-white/5 rounded-full filter blur-2xl" />

        <div className="relative text-center text-white max-w-lg">
          <div className="w-20 h-20 bg-white/10 backdrop-blur rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/10">
            <ClipboardList className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black mb-4 tracking-tight">
            Crea encuestas profesionales
          </h2>
          <p className="text-primary-100 text-lg leading-relaxed mb-12">
            Diseña cuestionarios con validacion metodologica integrada. Perfecto para tesis, investigaciones y proyectos academicos.
          </p>

          <div className="space-y-4 text-left">
            {[
              { icon: ClipboardList, text: 'Constructor visual drag & drop con 10+ tipos de preguntas' },
              { icon: BarChart3, text: 'Analisis de confiabilidad y factorial exploratorio' },
              { icon: Download, text: 'Exportacion a CSV, Excel y formato SPSS' },
              { icon: Shield, text: 'Encuestas anonimas con distribucion por QR' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 bg-white/10 backdrop-blur rounded-xl p-4 border border-white/10">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-primary-200" />
                </div>
                <p className="text-sm text-primary-100">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-6">
            <Link to="/" className="inline-block mb-6 group">
              <img src="/logo.png" alt="SurveyLab" className="h-16 w-auto object-contain group-hover:scale-105 transition-transform duration-300" />
            </Link>
            <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">
              Crea tu cuenta
            </h1>
            <p className="text-slate-500">
              Comienza a crear encuestas profesionales gratis
            </p>
          </div>

          {/* Social Login Buttons */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              onClick={handleGoogleLogin}
              disabled={socialLoading === 'google'}
              className="btn-google py-2.5 text-sm"
            >
              {socialLoading === 'google' ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon className="w-4 h-4" />}
              Google
            </button>
            <button
              onClick={handleGithubLogin}
              disabled={socialLoading === 'github'}
              className="btn-github py-2.5 text-sm"
            >
              {socialLoading === 'github' ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitHubIcon className="w-4 h-4" />}
              GitHub
            </button>
          </div>

          <div className="divider-with-text">
            <span>o registrate con email</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 mt-5">
            <div className="form-group">
              <label htmlFor="fullName" className="label">Nombre completo</label>
              <div className="relative">
                <input id="fullName" name="fullName" type="text" required className="input-with-icon" value={formData.fullName} onChange={handleChange} placeholder="Juan Perez" />
                <User className="input-icon" />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email" className="label">Correo electronico</label>
              <div className="relative">
                <input id="email" name="email" type="email" required className="input-with-icon" value={formData.email} onChange={handleChange} placeholder="tu@email.com" />
                <Mail className="input-icon" />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="institution" className="label">
                Institucion <span className="text-slate-400 font-normal">(opcional)</span>
              </label>
              <div className="relative">
                <input id="institution" name="institution" type="text" className="input-with-icon" value={formData.institution} onChange={handleChange} placeholder="Universidad o organizacion" />
                <Building2 className="input-icon" />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="label">Contraseña</label>
              <div className="relative">
                <input
                  id="password" name="password"
                  type={showPassword ? 'text' : 'password'}
                  required className="input pl-11 pr-11"
                  value={formData.password} onChange={handleChange}
                  placeholder="Minimo 8 caracteres con un numero"
                />
                <Lock className="input-icon" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <PasswordStrength password={formData.password} />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="label">Confirmar contraseña</label>
              <div className="relative">
                <input id="confirmPassword" name="confirmPassword" type="password" required className="input-with-icon" value={formData.confirmPassword} onChange={handleChange} placeholder="Repite tu contraseña" />
                <Lock className="input-icon" />
                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 absolute right-4 top-1/2 -translate-y-1/2 animate-scale-in" />
                )}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 mt-6 text-base">
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creando cuenta...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Crear Cuenta
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-slate-500 text-sm">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-bold text-primary-600 hover:text-primary-500 transition-colors">
              Inicia sesion
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
