import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { adminAPI } from '../services/api';
import { Navigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Users, ClipboardList, MessageSquare, TrendingUp,
  Search, Loader2, Shield, BarChart3, PieChart as PieChartIcon,
  ArrowLeft, Calendar, CheckCircle2, Target, Activity, Award,
  Building2, Filter, X, ChevronDown, Trash2, AlertTriangle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';

const COLORS = ['#38a89e', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#06b6d4', '#ec4899', '#38a89e'];
const STATUS_COLORS = { draft: '#94a3b8', published: '#10b981', closed: '#f59e0b', archived: '#6b7280' };
const STATUS_LABELS = { draft: 'Borrador', published: 'Publicada', closed: 'Cerrada', archived: 'Archivada' };

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [usage, setUsage] = useState(null);
  const [users, setUsers] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showInstitutionDropdown, setShowInstitutionDropdown] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadData();
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadUsers();
    }
  }, [search, institutionFilter, pagination.page]);

  const loadData = async () => {
    try {
      const [statsRes, usageRes, instRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsage(),
        adminAPI.getInstitutions()
      ]);
      setStats(statsRes.data);
      setUsage(usageRes.data);
      setInstitutions(instRes.data.institutions || []);
    } catch {
      toast.error('Error al cargar estadisticas');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const params = { page: pagination.page, limit: 15, search };
      if (institutionFilter) params.institution = institutionFilter;
      const res = await adminAPI.getUsers(params);
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch {
      // silent
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      const res = await adminAPI.deleteUser(deleteModal.id);
      toast.success(res.data.message || 'Usuario eliminado');
      setDeleteModal(null);
      loadUsers();
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al eliminar usuario');
    } finally {
      setDeleting(false);
    }
  };

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  const statusData = stats?.surveysByStatus
    ? Object.entries(stats.surveysByStatus)
        .filter(([, v]) => v > 0)
        .map(([key, value]) => ({ name: STATUS_LABELS[key] || key, value, fill: STATUS_COLORS[key] }))
    : [];

  // Datos para grafico de instituciones (top 8)
  const institutionChartData = institutions.slice(0, 8).map((inst, idx) => ({
    name: inst.name.length > 20 ? inst.name.substring(0, 20) + '...' : inst.name,
    fullName: inst.name,
    investigadores: inst.researchers,
    encuestas: inst.totalSurveys,
    fill: COLORS[idx % COLORS.length]
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 25px 25px, white 2px, transparent 0)',
            backgroundSize: '50px 50px'
          }} />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Volver al Dashboard
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary-400" />
                </div>
                Panel de Administracion
              </h1>
              <p className="text-slate-400 mt-1 text-sm sm:text-base">Monitoreo de usuarios, encuestas y metricas de la plataforma</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            { id: 'overview', label: 'Resumen', icon: BarChart3 },
            { id: 'users', label: 'Investigadores', icon: Users },
            { id: 'analytics', label: 'Efectividad', icon: Activity },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-primary-700 shadow-md'
                  : 'bg-white/50 text-slate-500 hover:bg-white hover:text-slate-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                { icon: Users, label: 'Total Usuarios', value: stats?.totalUsers || 0, sub: `${stats?.recentUsers || 0} nuevos este mes`, color: 'from-primary-500 to-cyan-600' },
                { icon: ClipboardList, label: 'Total Encuestas', value: stats?.totalSurveys || 0, sub: `${stats?.activeSurveys || 0} activas`, color: 'from-emerald-500 to-teal-600' },
                { icon: MessageSquare, label: 'Total Respuestas', value: stats?.totalResponses || 0, sub: `${stats?.avgResponsesPerSurvey || 0} prom/enc`, color: 'from-violet-500 to-purple-600' },
                { icon: CheckCircle2, label: 'Tasa Completado', value: `${stats?.completionRate || 0}%`, sub: `${stats?.completedResponses || 0} completadas`, color: 'from-amber-500 to-orange-600' },
              ].map((card) => (
                <div key={card.label} className="card p-4 sm:p-5 hover-lift">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-slate-500 truncate">{card.label}</p>
                      <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{card.value}</p>
                      <p className="text-[10px] sm:text-xs text-slate-400 mt-1 truncate">{card.sub}</p>
                    </div>
                    <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <card.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Registrations by Month */}
              <div className="lg:col-span-2 card p-4 sm:p-6">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary-600" />
                  Registros de Usuarios por Mes
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={usage?.registrationsByMonth || []}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38a89e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#38a89e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={30} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="count" name="Usuarios" stroke="#38a89e" fill="url(#colorUsers)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Surveys by Status */}
              <div className="card p-4 sm:p-6">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <PieChartIcon className="w-4 h-4 text-primary-600" />
                  Encuestas por Estado
                </h3>
                {statusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="45%"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
                    Sin datos
                  </div>
                )}
              </div>
            </div>

            {/* Investigators by Institution */}
            {institutionChartData.length > 0 && (
              <div className="card p-4 sm:p-6">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-violet-600" />
                  Investigadores por Institucion
                </h3>
                <ResponsiveContainer width="100%" height={institutionChartData.length * 50 + 40}>
                  <BarChart data={institutionChartData} layout="vertical" margin={{ left: 0, right: 20, top: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                    <YAxis type="category" dataKey="fullName" width={160} tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                      cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} iconType="circle" />
                    <Bar dataKey="investigadores" name="Investigadores" fill="#06b6d4" radius={[0, 6, 6, 0]} animationDuration={800} />
                    <Bar dataKey="encuestas" name="Encuestas" fill="#06b6d4" radius={[0, 6, 6, 0]} animationDuration={800} animationBegin={200} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Surveys Created by Month */}
            <div className="card p-4 sm:p-6">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-emerald-600" />
                Encuestas Creadas por Mes
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={usage?.surveysCreatedByMonth || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={30} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                  <Bar dataKey="count" name="Encuestas" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="space-y-4 animate-fade-in">
            {/* Search & Filters */}
            <div className="card p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                  <input
                    type="text"
                    className="input-with-icon"
                    placeholder="Buscar por nombre, email..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
                  />
                  <Search className="input-icon" />
                </div>

                {/* Institution Filter */}
                <div className="relative">
                  <button
                    onClick={() => setShowInstitutionDropdown(!showInstitutionDropdown)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border w-full sm:w-auto justify-between sm:justify-start ${
                      institutionFilter
                        ? 'bg-primary-50 border-primary-200 text-primary-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Building2 className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate max-w-[180px]">
                      {institutionFilter || 'Todas las instituciones'}
                    </span>
                    {institutionFilter ? (
                      <X
                        className="w-4 h-4 flex-shrink-0 hover:text-red-500"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInstitutionFilter('');
                          setPagination(p => ({ ...p, page: 1 }));
                          setShowInstitutionDropdown(false);
                        }}
                      />
                    ) : (
                      <ChevronDown className="w-4 h-4 flex-shrink-0" />
                    )}
                  </button>

                  {showInstitutionDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowInstitutionDropdown(false)} />
                      <div className="absolute right-0 sm:right-0 top-full mt-2 w-full sm:w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-20 max-h-72 overflow-y-auto">
                        <div className="p-2">
                          <button
                            onClick={() => {
                              setInstitutionFilter('');
                              setPagination(p => ({ ...p, page: 1 }));
                              setShowInstitutionDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                              !institutionFilter ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-slate-50 text-slate-600'
                            }`}
                          >
                            Todas las instituciones
                          </button>
                          {institutions.map((inst) => (
                            <button
                              key={inst.name}
                              onClick={() => {
                                setInstitutionFilter(inst.name);
                                setPagination(p => ({ ...p, page: 1 }));
                                setShowInstitutionDropdown(false);
                              }}
                              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors flex items-center justify-between ${
                                institutionFilter === inst.name ? 'bg-primary-50 text-primary-700 font-medium' : 'hover:bg-slate-50 text-slate-600'
                              }`}
                            >
                              <span className="truncate mr-2">{inst.name}</span>
                              <span className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">
                                {inst.researchers} inv.
                              </span>
                            </button>
                          ))}
                          {institutions.length === 0 && (
                            <p className="text-center text-slate-400 py-4 text-sm">Sin instituciones registradas</p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Active filter indicator */}
              {institutionFilter && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <Filter className="w-3.5 h-3.5 text-primary-500" />
                  <span className="text-slate-500">Filtrando por:</span>
                  <span className="px-2.5 py-1 bg-primary-50 text-primary-700 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                    <Building2 className="w-3 h-3" />
                    {institutionFilter}
                    <button
                      onClick={() => { setInstitutionFilter(''); setPagination(p => ({ ...p, page: 1 })); }}
                      className="ml-1 hover:text-red-500 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                  <span className="text-slate-400 text-xs">
                    ({pagination.total} investigador{pagination.total !== 1 ? 'es' : ''})
                  </span>
                </div>
              )}
            </div>

            {/* Institution Summary Cards (mobile-friendly) */}
            {!institutionFilter && institutions.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {institutions.slice(0, 8).map((inst, idx) => (
                  <button
                    key={inst.name}
                    onClick={() => { setInstitutionFilter(inst.name); setPagination(p => ({ ...p, page: 1 })); }}
                    className="card p-3 sm:p-4 text-left hover-lift transition-all hover:border-primary-200 group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold`}
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}>
                        {inst.researchers}
                      </div>
                      <span className="text-xs text-slate-400 group-hover:text-primary-500 transition-colors">inv.</span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-700 truncate" title={inst.name}>{inst.name}</p>
                    <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">{inst.totalSurveys} encuesta{inst.totalSurveys !== 1 ? 's' : ''}</p>
                  </button>
                ))}
              </div>
            )}

            {/* Users Table */}
            <div className="card overflow-hidden">
              {/* Mobile Cards View */}
              <div className="block sm:hidden divide-y divide-slate-100">
                {users.map((u) => (
                  <div key={u.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center flex-shrink-0">
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white text-xs font-bold">
                            {u.fullName?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-slate-900 truncate">{u.fullName}</p>
                        <p className="text-xs text-slate-400 truncate">{u.email}</p>
                        {u.institution && (
                          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {u.institution}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-700 rounded-md text-[10px] font-semibold">
                            <ClipboardList className="w-3 h-3" />
                            {u.surveysCount} enc.
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-semibold">
                            <MessageSquare className="w-3 h-3" />
                            {u.responsesReceived} resp.
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                            u.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {u.role === 'admin' ? 'Admin' : 'Investigador'}
                          </span>
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => setDeleteModal(u)}
                              className="p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                              title="Eliminar usuario"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      {['Usuario', 'Institucion', 'Genero', 'Encuestas', 'Respuestas', 'Rol', 'Registro', ''].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center flex-shrink-0">
                              {u.avatarUrl ? (
                                <img src={u.avatarUrl} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-white text-xs font-bold">
                                  {u.fullName?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-sm text-slate-900">{u.fullName}</p>
                              <p className="text-xs text-slate-400">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{u.institution || '—'}</td>
                        <td className="px-4 py-3 text-sm text-slate-600 capitalize">{u.gender || '—'}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 text-primary-700 rounded-lg text-xs font-semibold">
                            <ClipboardList className="w-3 h-3" />
                            {u.surveysCount}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold">
                            <MessageSquare className="w-3 h-3" />
                            {u.responsesReceived}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                            u.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {u.role === 'admin' ? 'Admin' : 'Investigador'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">
                          {new Date(u.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-4 py-3">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => setDeleteModal(u)}
                              className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                              title="Eliminar usuario"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {users.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>No se encontraron usuarios</p>
                </div>
              )}

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200 gap-2">
                  <p className="text-xs sm:text-sm text-slate-500">
                    Mostrando {users.length} de {pagination.total} usuarios
                  </p>
                  <div className="flex gap-1 flex-wrap justify-center">
                    {Array.from({ length: pagination.pages }, (_, i) => (
                      <button
                        key={i}
                        onClick={() => setPagination(p => ({ ...p, page: i + 1 }))}
                        className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                          pagination.page === i + 1
                            ? 'bg-primary-600 text-white shadow-md'
                            : 'bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-fade-in">
            {/* Effectiveness Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {[
                {
                  icon: Target,
                  label: 'Efectividad de Encuestas',
                  value: `${usage?.effectivenessRate || 0}%`,
                  desc: 'Encuestas publicadas que recibieron al menos una respuesta',
                  color: 'from-emerald-500 to-teal-600'
                },
                {
                  icon: Activity,
                  label: 'Promedio de Preguntas',
                  value: usage?.avgQuestionsPerSurvey || 0,
                  desc: 'Preguntas promedio por encuesta creada',
                  color: 'from-violet-500 to-purple-600'
                },
                {
                  icon: Award,
                  label: 'Tasa de Completado',
                  value: `${stats?.completionRate || 0}%`,
                  desc: 'Respuestas completadas del total iniciadas',
                  color: 'from-amber-500 to-orange-600'
                },
              ].map((card) => (
                <div key={card.label} className="card p-5 sm:p-6 hover-lift">
                  <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg mb-4`}>
                    <card.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">{card.value}</p>
                  <p className="text-sm font-medium text-slate-700 mt-1">{card.label}</p>
                  <p className="text-xs text-slate-400 mt-1">{card.desc}</p>
                </div>
              ))}
            </div>

            {/* Satisfaction Metrics */}
            <div className="card p-4 sm:p-6">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary-600" />
                Indicadores de Satisfaccion y Uso
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {[
                  { label: 'Encuestas con respuestas', current: stats?.activeSurveys || 0, total: stats?.totalSurveys || 1, color: 'bg-emerald-500' },
                  { label: 'Respuestas completadas', current: stats?.completedResponses || 0, total: stats?.totalResponses || 1, color: 'bg-primary-500' },
                  { label: 'Usuarios activos (con encuestas)', current: usage?.topUsers?.filter(u => u.surveysCount > 0).length || 0, total: stats?.totalUsers || 1, color: 'bg-violet-500' },
                  { label: 'Encuestas publicadas', current: (stats?.surveysByStatus?.published || 0) + (stats?.surveysByStatus?.closed || 0), total: stats?.totalSurveys || 1, color: 'bg-amber-500' },
                ].map((metric) => {
                  const pct = Math.min(100, Math.round((metric.current / metric.total) * 100));
                  return (
                    <div key={metric.label}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs sm:text-sm font-medium text-slate-700">{metric.label}</span>
                        <span className="text-xs sm:text-sm font-bold text-slate-900">{metric.current} / {metric.total} ({pct}%)</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${metric.color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Institutions Ranking */}
            {institutions.length > 0 && (
              <div className="card p-4 sm:p-6">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-violet-500" />
                  Ranking de Instituciones
                </h3>
                <div className="space-y-3">
                  {institutions.slice(0, 10).map((inst, idx) => {
                    const maxResearchers = institutions[0]?.researchers || 1;
                    const pct = Math.round((inst.researchers / maxResearchers) * 100);
                    return (
                      <div key={inst.name} className="group">
                        <div className="flex items-center gap-3 mb-1.5">
                          <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold`}
                            style={{ backgroundColor: COLORS[idx % COLORS.length] }}>
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs sm:text-sm font-medium text-slate-700 truncate">{inst.name}</p>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className="text-xs text-slate-500">{inst.researchers} inv.</span>
                                <span className="text-xs text-slate-400">|</span>
                                <span className="text-xs text-slate-500">{inst.totalSurveys} enc.</span>
                              </div>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{ width: `${pct}%`, backgroundColor: COLORS[idx % COLORS.length] }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Top Users */}
            <div className="card p-4 sm:p-6">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                Usuarios Mas Activos
              </h3>
              <div className="space-y-3">
                {(usage?.topUsers || []).slice(0, 5).map((u, idx) => (
                  <div key={u.id} className="flex items-center gap-3 sm:gap-4 p-2.5 sm:p-3 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-white text-xs sm:text-sm font-bold ${
                      idx === 0 ? 'bg-amber-500' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-orange-400' : 'bg-slate-300'
                    }`}>
                      {idx + 1}
                    </div>
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center flex-shrink-0">
                      {u.avatarUrl ? (
                        <img src={u.avatarUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white text-[10px] sm:text-xs font-bold">
                          {u.fullName?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs sm:text-sm text-slate-900 truncate">{u.fullName}</p>
                      <p className="text-[10px] sm:text-xs text-slate-400 truncate">{u.institution || u.email}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 bg-primary-50 text-primary-700 rounded-lg text-[10px] sm:text-xs font-bold flex-shrink-0">
                      {u.surveysCount} enc.
                    </span>
                  </div>
                ))}
                {(!usage?.topUsers || usage.topUsers.length === 0) && (
                  <p className="text-center text-slate-400 py-8 text-sm">Sin datos aun</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => !deleting && setDeleteModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Eliminar usuario</h3>
                <p className="text-sm text-slate-500">Esta accion no se puede deshacer</p>
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-slate-700">
                Se eliminara permanentemente a <strong>{deleteModal.fullName}</strong> ({deleteModal.email}) junto con todas sus encuestas y datos asociados.
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal(null)}
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteUser}
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                {deleting ? 'Eliminando...' : 'Eliminar usuario'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
