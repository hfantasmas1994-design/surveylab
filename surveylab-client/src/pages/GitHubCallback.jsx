import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

export default function GitHubCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [error, setError] = useState(null);
  const processed = useRef(false);

  useEffect(() => {
    // Evitar doble ejecucion por React StrictMode
    if (processed.current) return;
    processed.current = true;

    const code = searchParams.get('code');
    const returnedState = searchParams.get('state');
    const ghError = searchParams.get('error');
    const ghErrorDesc = searchParams.get('error_description');

    // GitHub redirige con error cuando el usuario deniega el acceso
    if (ghError) {
      const msg = ghErrorDesc || ghError;
      setError(msg);
      toast.error(msg);
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    if (!code) {
      setError('No se recibio el codigo de autorizacion de GitHub.');
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    // Validar state CSRF contra el almacenado en sessionStorage
    const savedState = sessionStorage.getItem('github_oauth_state');
    sessionStorage.removeItem('github_oauth_state');

    if (!savedState || savedState !== returnedState) {
      setError('Error de seguridad: el parametro state no coincide. Intenta de nuevo.');
      toast.error('Error de seguridad en la autenticacion');
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    handleGitHubAuth(code, returnedState);
  }, []);

  const handleGitHubAuth = async (code, state) => {
    try {
      const res = await authAPI.githubAuth({ code, state });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      updateUser(res.data.user);
      toast.success('¡Bienvenido!');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.details || 'Error al autenticar con GitHub';
      setError(msg);
      toast.error(msg);
      setTimeout(() => navigate('/login'), 4000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center animate-fade-in">
        <div className="mx-auto mb-6">
          <img src="/logo.png" alt="SurveyLab" className="h-20 w-auto object-contain mx-auto" />
        </div>
        {error ? (
          <>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Error de autenticacion</h2>
            <p className="text-slate-500">{error}</p>
            <p className="text-sm text-slate-400 mt-2">Redirigiendo al login...</p>
          </>
        ) : (
          <>
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Autenticando con GitHub</h2>
            <p className="text-slate-500">Espera un momento...</p>
          </>
        )}
      </div>
    </div>
  );
}
