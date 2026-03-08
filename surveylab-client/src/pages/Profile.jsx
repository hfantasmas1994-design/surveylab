import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  User, Mail, Building2, Camera, Save, Lock, Eye, EyeOff,
  Loader2, ClipboardList, MessageSquare, Calendar, Shield,
  Users as UsersIcon, ArrowLeft, FileText, CheckCircle2
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    institution: '',
    gender: '',
    bio: '',
    avatarUrl: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      const p = res.data.user;
      setProfile(p);
      setFormData({
        fullName: p.fullName || '',
        institution: p.institution || '',
        gender: p.gender || '',
        bio: p.bio || '',
        avatarUrl: p.avatarUrl || ''
      });
      setAvatarPreview(p.avatarUrl || null);
    } catch {
      toast.error('Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('La imagen no debe superar 2MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Solo se permiten archivos de imagen');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarPreview(ev.target.result);
      setFormData({ ...formData, avatarUrl: ev.target.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }

    setSaving(true);
    try {
      const res = await authAPI.updateProfile(formData);
      const updated = res.data.user;
      updateUser(updated);
      setProfile({ ...profile, ...updated });
      toast.success('Perfil actualizado correctamente');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setSavingPassword(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Contraseña actualizada correctamente');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar la contraseña');
    } finally {
      setSavingPassword(false);
    }
  };

  const togglePassword = (field) => {
    setShowPasswords({ ...showPasswords, [field]: !showPasswords[field] });
  };

  // Calcular completitud del perfil
  const getProfileCompleteness = () => {
    const fields = [
      { key: 'fullName', filled: !!formData.fullName },
      { key: 'institution', filled: !!formData.institution },
      { key: 'gender', filled: !!formData.gender },
      { key: 'bio', filled: !!formData.bio },
      { key: 'avatarUrl', filled: !!avatarPreview }
    ];
    const filled = fields.filter(f => f.filled).length;
    return { filled, total: fields.length, percentage: Math.round((filled / fields.length) * 100), fields };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '??';
  };

  const completeness = getProfileCompleteness();

  const GENDER_LABELS = {
    masculino: 'Masculino',
    femenino: 'Femenino',
    otro: 'Otro',
    prefiero_no_decir: 'Prefiero no decir'
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 via-cyan-600 to-violet-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 25px 25px, white 2px, transparent 0)',
            backgroundSize: '50px 50px'
          }} />
        </div>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-4 sm:mb-6 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Volver al Dashboard
          </Link>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white/20 backdrop-blur border-2 border-white/30 shadow-xl">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-xl sm:text-2xl font-bold">
                    {getInitials(formData.fullName)}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-xl shadow-lg flex items-center justify-center text-primary-600 hover:bg-primary-50 transition-colors"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div className="text-white text-center sm:text-left">
              <h1 className="text-xl sm:text-2xl font-bold">{profile?.fullName}</h1>
              <p className="text-white/70 text-sm sm:text-base">{profile?.email}</p>
              <div className="flex items-center justify-center sm:justify-start gap-3 mt-2 flex-wrap">
                <span className="px-2.5 py-0.5 bg-white/20 rounded-lg text-xs font-medium backdrop-blur">
                  {profile?.role === 'admin' ? 'Administrador' : 'Investigador'}
                </span>
                {profile?.gender && (
                  <span className="px-2.5 py-0.5 bg-white/10 rounded-lg text-xs backdrop-blur">
                    {GENDER_LABELS[profile.gender] || profile.gender}
                  </span>
                )}
                {profile?.provider && (
                  <span className="px-2.5 py-0.5 bg-white/10 rounded-lg text-xs backdrop-blur capitalize">
                    {profile.provider}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">

          {/* Stats & Completeness */}
          <div className="lg:col-span-1 space-y-4">
            {/* Profile Completeness */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Completitud del Perfil
              </h3>
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      completeness.percentage === 100 ? 'bg-emerald-500' :
                      completeness.percentage >= 60 ? 'bg-primary-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${completeness.percentage}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-slate-700 min-w-[3rem] text-right">
                  {completeness.percentage}%
                </span>
              </div>
              <div className="space-y-1.5">
                {[
                  { key: 'fullName', label: 'Nombre completo' },
                  { key: 'institution', label: 'Institucion' },
                  { key: 'gender', label: 'Genero' },
                  { key: 'bio', label: 'Biografia' },
                  { key: 'avatarUrl', label: 'Foto de perfil' },
                ].map((item) => {
                  const field = completeness.fields.find(f => f.key === item.key);
                  return (
                    <div key={item.key} className="flex items-center gap-2 text-xs">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        field?.filled ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {field?.filled ? <CheckCircle2 className="w-3 h-3" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                      </div>
                      <span className={field?.filled ? 'text-slate-600' : 'text-slate-400'}>{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats Cards */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Estadisticas</h3>
              <div className="space-y-4">
                {[
                  { icon: ClipboardList, label: 'Encuestas creadas', value: profile?.surveysCount || 0, color: 'text-primary-600 bg-primary-50' },
                  { icon: MessageSquare, label: 'Respuestas recibidas', value: profile?.responsesReceived || 0, color: 'text-emerald-600 bg-emerald-50' },
                  { icon: UsersIcon, label: 'Respuestas dadas', value: profile?.responsesGiven || 0, color: 'text-violet-600 bg-violet-50' },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                      <p className="text-xs text-slate-500">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Calendar className="w-4 h-4" />
                <span>Miembro desde</span>
              </div>
              <p className="font-semibold text-slate-900 mt-1">
                {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('es-PE', {
                  year: 'numeric', month: 'long', day: 'numeric'
                }) : '—'}
              </p>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <form onSubmit={handleSave} className="card p-4 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                <User className="w-5 h-5 text-primary-600" />
                Informacion Personal
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                <div className="form-group">
                  <label className="label">Nombre completo</label>
                  <div className="relative">
                    <input
                      name="fullName"
                      type="text"
                      required
                      className="input-with-icon"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Tu nombre completo"
                    />
                    <User className="input-icon" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="label">Correo electronico</label>
                  <div className="relative">
                    <input
                      type="email"
                      className="input-with-icon bg-slate-50 cursor-not-allowed"
                      value={profile?.email || ''}
                      disabled
                    />
                    <Mail className="input-icon" />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">El correo no se puede cambiar</p>
                </div>

                <div className="form-group">
                  <label className="label">Institucion</label>
                  <div className="relative">
                    <input
                      name="institution"
                      type="text"
                      className="input-with-icon"
                      value={formData.institution}
                      onChange={handleChange}
                      placeholder="Universidad u organizacion"
                    />
                    <Building2 className="input-icon" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="label">Genero</label>
                  <select
                    name="gender"
                    className="input"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Seleccionar...</option>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                    <option value="prefiero_no_decir">Prefiero no decir</option>
                  </select>
                </div>

                <div className="form-group md:col-span-2">
                  <label className="label flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    Biografia
                  </label>
                  <textarea
                    name="bio"
                    className="input min-h-[80px] resize-y"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Cuentanos sobre ti, tu area de investigacion, intereses academicos..."
                    maxLength={500}
                    rows={3}
                  />
                  <p className="text-xs text-slate-400 mt-1 text-right">{formData.bio.length}/500</p>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button type="submit" disabled={saving} className="btn-primary px-6">
                  {saving ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Guardando...</>
                  ) : (
                    <><Save className="w-4 h-4" /> Guardar Cambios</>
                  )}
                </button>
              </div>
            </form>

            {/* Password Change */}
            {!profile?.provider && (
              <form onSubmit={handlePasswordChange} className="card p-4 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary-600" />
                  Cambiar Contraseña
                </h2>

                <div className="space-y-4">
                  {[
                    { name: 'currentPassword', label: 'Contraseña actual', key: 'current', placeholder: 'Tu contraseña actual' },
                    { name: 'newPassword', label: 'Nueva contraseña', key: 'new', placeholder: 'Minimo 8 caracteres' },
                    { name: 'confirmPassword', label: 'Confirmar nueva contraseña', key: 'confirm', placeholder: 'Repite la nueva contraseña' },
                  ].map((field) => (
                    <div key={field.name} className="form-group">
                      <label className="label">{field.label}</label>
                      <div className="relative">
                        <input
                          name={field.name}
                          type={showPasswords[field.key] ? 'text' : 'password'}
                          required
                          className="input pl-11 pr-11"
                          value={passwordData[field.name]}
                          onChange={(e) => setPasswordData({ ...passwordData, [field.name]: e.target.value })}
                          placeholder={field.placeholder}
                        />
                        <Lock className="input-icon" />
                        <button
                          type="button"
                          onClick={() => togglePassword(field.key)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showPasswords[field.key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end mt-6">
                  <button type="submit" disabled={savingPassword} className="btn-secondary px-6">
                    {savingPassword ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Cambiando...</>
                    ) : (
                      <><Lock className="w-4 h-4" /> Cambiar Contraseña</>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
