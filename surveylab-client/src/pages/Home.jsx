import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import {
  ArrowRight, ClipboardList, BarChart3, Download, QrCode, Shield,
  Smartphone, GripVertical, CheckCircle2, Sparkles, Zap, Globe,
  Target, TrendingUp, Users, ChevronRight, Star,
  BarChart2, PieChart, Hash, Calendar, Mail, Award, ListOrdered,
  AlignLeft, Type, ChevronUp, Monitor, ArrowUpRight, Play,
  BookOpen, FileSpreadsheet, Lock, ClipboardCheck
} from 'lucide-react';

// ─── Animation Variants ──────────────────────────────────────────────────────

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const iconHover = {
  rest: { scale: 1, rotate: 0 },
  hover: {
    scale: 1.2,
    rotate: -8,
    transition: { type: 'spring', stiffness: 400, damping: 12 },
  },
  tap: { scale: 0.9, rotate: 6 },
};

const iconSpin = {
  rest: { scale: 1, rotate: 0 },
  hover: {
    scale: 1.15,
    rotate: 360,
    transition: { duration: 0.6, ease: 'easeInOut' },
  },
  tap: { scale: 0.9 },
};

// ─── Reusable Components ─────────────────────────────────────────────────────

const sectionAnimations = {
  fadeUp: {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0 },
  },
  fadeLeft: {
    hidden: { opacity: 0, x: -60 },
    visible: { opacity: 1, x: 0 },
  },
  fadeRight: {
    hidden: { opacity: 0, x: 60 },
    visible: { opacity: 1, x: 0 },
  },
  rotateIn: {
    hidden: { opacity: 0, rotate: -5, scale: 0.95 },
    visible: { opacity: 1, rotate: 0, scale: 1 },
  },
  rotateRight: {
    hidden: { opacity: 0, rotate: 5, scale: 0.95 },
    visible: { opacity: 1, rotate: 0, scale: 1 },
  },
  flipUp: {
    hidden: { opacity: 0, rotateX: 15, y: 40 },
    visible: { opacity: 1, rotateX: 0, y: 0 },
  },
  zoomIn: {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
  },
  slideRotate: {
    hidden: { opacity: 0, x: -40, rotate: -3 },
    visible: { opacity: 1, x: 0, rotate: 0 },
  },
};

function AnimatedSection({ children, className, delay = 0, variant = 'fadeUp' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const anim = sectionAnimations[variant] || sectionAnimations.fadeUp;

  return (
    <motion.div
      ref={ref}
      initial={anim.hidden}
      animate={isInView ? anim.visible : anim.hidden}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      style={{ perspective: 1000 }}
    >
      {children}
    </motion.div>
  );
}

function useCountUp(end, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const startTime = Date.now();
        const step = () => {
          const progress = Math.min((Date.now() - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.floor(eased * end));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.3 });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return [count, ref];
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function Home() {
  const { user } = useAuth();
  const { scrollY } = useScroll();
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Parallax transforms
  const heroY = useTransform(scrollY, [0, 800], [0, 100]);
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);
  const blob1Y = useTransform(scrollY, [0, 600], [0, -80]);
  const blob2Y = useTransform(scrollY, [0, 600], [0, -40]);
  const blob3Y = useTransform(scrollY, [0, 600], [0, -120]);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen overflow-hidden">
      {/* ═══ HERO ═══ */}
      <section className="relative bg-gradient-to-br from-primary-800 via-primary-700 to-cyan-700 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, rgba(255,255,255,0.1) 2px, transparent 0)`,
            backgroundSize: '50px 50px'
          }} />
          <motion.div style={{ y: blob1Y }} className="absolute -top-20 left-1/4 w-[600px] h-[600px] bg-cyan-400/15 rounded-full filter blur-[120px] will-change-transform" />
          <motion.div style={{ y: blob2Y }} className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary-400/10 rounded-full filter blur-[100px] will-change-transform" />
          <motion.div style={{ y: blob3Y }} className="absolute top-1/3 -left-20 w-[400px] h-[400px] bg-emerald-400/8 rounded-full filter blur-[100px] will-change-transform" />
        </div>

        {/* Hero content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8 lg:pt-20 lg:pb-12">
          <motion.div
            style={{ y: heroY, opacity: heroOpacity }}
            className="text-center"
          >
            {/* White Logo above heading */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center mb-6"
            >
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-white/15 rounded-full filter blur-[50px] scale-125"
                  animate={{ scale: [1.25, 1.4, 1.25], opacity: [0.15, 0.25, 0.15] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                />
                <img
                  src="/logo.png"
                  alt="SurveyLab"
                  className="relative h-24 sm:h-28 lg:h-32 w-auto drop-shadow-2xl brightness-0 invert"
                />
              </div>
            </motion.div>

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-6 border border-white/20"
            >
              <ClipboardCheck className="w-4 h-4" />
              Plataforma de Investigacion Academica
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4 leading-[1.1] tracking-tight max-w-4xl mx-auto"
            >
              Diseña encuestas con{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-emerald-200 to-cyan-300 animate-gradient" style={{ backgroundSize: '200% auto' }}>
                rigor estadistico
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="text-base sm:text-lg text-white/70 max-w-2xl mb-8 leading-relaxed mx-auto"
            >
              Crea, distribuye y analiza encuestas academicas con Alfa de Cronbach,
              analisis factorial, KMO y calculo de tamaño de muestra.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              transition={{ delayChildren: 0.5 }}
              className="flex flex-col sm:flex-row justify-center gap-3 mb-8"
            >
              {user ? (
                <motion.div variants={staggerItem} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/dashboard" className="btn-primary px-8 py-4 text-base shadow-xl">
                    Ir al Dashboard
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </motion.div>
              ) : (
                <>
                  <motion.div variants={staggerItem} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }} className="relative">
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-white/20 blur-xl -z-10"
                      animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                    <Link to="/register" className="inline-flex items-center gap-2 btn bg-white text-primary-700 hover:bg-primary-50 px-7 py-3.5 text-base shadow-xl font-bold rounded-xl">
                      <Sparkles className="w-5 h-5" />
                      Comenzar Gratis
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </motion.div>
                  <motion.div variants={staggerItem} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}>
                    <Link to="/login" className="inline-flex items-center gap-2 btn bg-white/10 text-white hover:bg-white/20 border border-white/25 px-7 py-3.5 text-base rounded-xl backdrop-blur-sm">
                      Iniciar Sesion
                    </Link>
                  </motion.div>
                </>
              )}
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-wrap justify-center gap-6"
            >
              {[
                { icon: Shield, text: '100% Seguro' },
                { icon: Zap, text: 'Instantaneo' },
                { icon: Globe, text: 'Desde cualquier lugar' },
              ].map((item) => (
                <motion.div
                  key={item.text}
                  className="flex items-center gap-1.5 text-white/60 text-xs"
                  whileHover={{ scale: 1.05, color: 'rgba(255,255,255,0.9)' }}
                >
                  <item.icon className="w-3.5 h-3.5 text-cyan-400" />
                  {item.text}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Dashboard Preview */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-36">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-5xl hidden lg:block"
          >
              <div className="bg-white rounded-2xl shadow-[0_25px_60px_-12px_rgba(0,0,0,0.35)] ring-1 ring-white/20 overflow-hidden">
                {/* Browser bar */}
                <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-slate-100 to-slate-50 border-b border-slate-200/80">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400 shadow-inner" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-inner" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-inner" />
                  </div>
                  <div className="flex-1 flex justify-center">
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 280 }}
                      transition={{ delay: 1.5, duration: 0.5 }}
                      className="bg-white rounded-lg px-3 py-1 text-xs text-slate-400 font-medium border border-slate-200 flex items-center gap-2"
                    >
                      <Lock className="w-3 h-3 text-emerald-500" />
                      surveylab.com/constructor
                    </motion.div>
                  </div>
                </div>

                <div className="p-5 bg-gradient-to-br from-white to-slate-50/50">
                  {/* Top toolbar */}
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5 }}
                    className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                        <ClipboardList className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-800">Encuesta de Calidad Educativa</div>
                        <div className="text-[10px] text-slate-400">3 secciones &middot; 12 preguntas</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.8 }}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-md border border-emerald-200"
                      >
                        Guardado
                      </motion.div>
                      <div className="px-2.5 py-1 bg-primary-500 text-white text-[10px] font-bold rounded-md">Publicar</div>
                    </div>
                  </motion.div>

                  <div className="flex gap-4">
                    {/* Sidebar mock */}
                    <div className="w-44 space-y-1.5 flex-shrink-0">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2 px-1">Secciones</div>
                      {[
                        { name: 'Calidad Docente', count: 5, active: true },
                        { name: 'Infraestructura', count: 4, active: false },
                        { name: 'Satisfaccion', count: 3, active: false },
                      ].map((s, i) => (
                        <motion.div
                          key={s.name}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.6 + i * 0.15, type: 'spring', stiffness: 200 }}
                          className={`px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-all cursor-pointer ${
                            s.active
                              ? 'bg-primary-50 text-primary-700 border border-primary-200 shadow-sm'
                              : 'text-slate-500 hover:bg-slate-50 border border-transparent'
                          }`}
                        >
                          <span>{s.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${s.active ? 'bg-primary-200 text-primary-700' : 'bg-slate-100 text-slate-400'}`}>{s.count}</span>
                        </motion.div>
                      ))}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.2 }}
                        className="px-3 py-2 rounded-xl text-xs text-primary-500 font-medium border border-dashed border-primary-300 text-center mt-2 hover:bg-primary-50 cursor-pointer transition-colors"
                      >
                        + Agregar seccion
                      </motion.div>
                    </div>

                    {/* Main panel - Questions */}
                    <div className="flex-1 space-y-2.5">
                      {[
                        { q: 'Los docentes explican de forma clara y comprensible', type: 'Likert 1-5', icon: BarChart2, color: 'from-primary-500 to-primary-600' },
                        { q: 'Las metodologias de ensenanza son variadas', type: 'Likert 1-5', icon: BarChart2, color: 'from-primary-500 to-primary-600' },
                        { q: '¿Cual es el principal aspecto a mejorar?', type: 'Opcion Multiple', icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600' },
                      ].map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 15, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ delay: 1.8 + i * 0.2, type: 'spring', stiffness: 200 }}
                          whileHover={{ scale: 1.01, boxShadow: '0 4px 15px rgba(0,0,0,0.08)' }}
                          className="bg-white border border-slate-200/80 rounded-xl p-3.5 flex items-center gap-3 hover:border-primary-200 transition-all cursor-pointer group"
                        >
                          <motion.div
                            whileHover={{ rotate: -5, scale: 1.1 }}
                            className={`w-9 h-9 bg-gradient-to-br ${item.color} rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm`}
                          >
                            <item.icon className="w-4 h-4 text-white" />
                          </motion.div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] text-slate-700 font-medium truncate">{item.q}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                              <span className="font-medium">{item.type}</span>
                              <span className="text-slate-300">&middot;</span>
                              <span className="text-primary-500">Obligatoria</span>
                            </div>
                          </div>
                          {item.type.includes('Likert') && (
                            <div className="flex gap-1">
                              {[1,2,3,4,5].map((n, j) => (
                                <motion.div
                                  key={n}
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ delay: 2.2 + i * 0.2 + j * 0.06, type: 'spring', stiffness: 400 }}
                                  className={`w-5 h-5 rounded-full border-2 transition-colors ${
                                    j < 3 + i
                                      ? 'bg-primary-100 border-primary-400'
                                      : 'border-slate-200 group-hover:border-slate-300'
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                          {item.type === 'Opcion Multiple' && (
                            <div className="flex flex-col gap-1">
                              {['A', 'B', 'C'].map((opt, j) => (
                                <motion.div
                                  key={opt}
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ delay: 2.6 + j * 0.08, type: 'spring', stiffness: 400 }}
                                  className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                    j === 0 ? 'border-emerald-400 bg-emerald-100' : 'border-slate-200'
                                  }`}
                                >
                                  {j === 0 && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />}
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>

                    {/* Right panel - mini stats */}
                    <div className="w-40 flex-shrink-0 space-y-2.5">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2 px-1">Estadisticas</div>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 2.4, type: 'spring' }}
                        className="bg-gradient-to-br from-primary-50 to-cyan-50 border border-primary-100 rounded-xl p-3"
                      >
                        <div className="flex items-end gap-1 h-16 mb-2">
                          {[40, 65, 85, 55, 75].map((h, i) => (
                            <motion.div
                              key={i}
                              initial={{ height: 0 }}
                              animate={{ height: `${h}%` }}
                              transition={{ delay: 2.6 + i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                              className="flex-1 bg-gradient-to-t from-primary-600 to-primary-400 rounded-sm hover:from-primary-500 hover:to-primary-300 transition-colors cursor-pointer"
                            />
                          ))}
                        </div>
                        <div className="text-center border-t border-primary-100 pt-2">
                          <span className="text-[10px] text-primary-500 font-medium">Alfa de Cronbach</span>
                          <motion.div
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 3.2, type: 'spring', stiffness: 300 }}
                            className="text-xl font-black text-primary-700"
                          >
                            0.87
                          </motion.div>
                        </div>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2.8 }}
                        className="bg-white border border-slate-200 rounded-xl p-3 text-center space-y-1"
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 3, type: 'spring' }}
                          className="text-lg font-black text-primary-600"
                        >
                          127
                        </motion.div>
                        <div className="text-[10px] text-slate-500 font-medium">Respuestas</div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '63%' }}
                            transition={{ delay: 3.2, duration: 0.8, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full"
                          />
                        </div>
                        <div className="text-[9px] text-slate-400">63% de la meta</div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Reflection glow */}
              <div className="h-24 bg-gradient-to-b from-white/15 to-transparent rounded-b-3xl filter blur-2xl -mt-6 mx-8" />
            </motion.div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#eefaf8" />
          </svg>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="py-24 lg:py-32 bg-gradient-to-b from-primary-50 via-white to-cyan-50/50 relative">
        <div className="absolute inset-0 bg-mesh" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection variant="rotateIn" className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 rounded-full text-primary-600 text-sm font-semibold mb-4">
              <Target className="w-4 h-4" />
              Funcionalidades
            </div>
            <h2 className="text-slate-900 mb-4 text-balance">
              Todo lo que necesitas para tu investigacion
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Herramientas profesionales diseñadas especificamente para investigadores academicos
            </p>
          </AnimatedSection>

          <StaggeredGrid className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<ClipboardList className="w-7 h-7" />}
              title="Constructor Visual"
              description="Diseña encuestas con arrastrar y soltar. Soporta escalas Likert, opcion multiple, matrices y 10+ tipos de preguntas."
              gradient="from-blue-500 to-cyan-500"
              features={['Drag & Drop', 'Items inversos', 'Vista previa']}
            />
            <FeatureCard
              icon={<BarChart3 className="w-7 h-7" />}
              title="Analisis Estadistico"
              description="Calcula Alfa de Cronbach, realiza analisis factorial, pruebas KMO y Bartlett automaticamente."
              gradient="from-primary-500 to-cyan-500"
              features={['Cronbach Alpha', 'KMO & Bartlett', 'PCA + Varimax']}
            />
            <FeatureCard
              icon={<Download className="w-7 h-7" />}
              title="Exportacion Profesional"
              description="Exporta tus datos a CSV, Excel o formato compatible con SPSS incluyendo archivo de sintaxis."
              gradient="from-emerald-500 to-teal-500"
              features={['CSV & Excel', 'Sintaxis SPSS', 'Codebook']}
            />
          </StaggeredGrid>

          {/* Shimmer divider */}
          <div className="my-12 relative">
            <div className="h-px bg-gradient-to-r from-transparent via-primary-200 to-transparent" />
            <motion.div
              className="absolute top-0 left-0 h-px w-1/3 bg-gradient-to-r from-transparent via-primary-400 to-transparent"
              animate={{ left: ['0%', '70%', '0%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          {/* Secondary features */}
          <StaggeredGrid className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: QrCode, title: 'Codigos QR', desc: 'Comparte encuestas con codigos QR escaneables' },
              { icon: Smartphone, title: 'Responsive', desc: 'Formularios optimizados para moviles' },
              { icon: TrendingUp, title: 'Tamaño de Muestra', desc: '6 metodos de calculo integrados' },
              { icon: Users, title: 'Colaborativo', desc: 'Resultados en tiempo real para tu equipo' },
            ].map((item) => (
              <motion.div
                key={item.title}
                variants={staggerItem}
                whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                className="flex items-start gap-4 p-5 rounded-2xl bg-white/80 border border-slate-100 hover:border-primary-200 hover:shadow-md transition-colors duration-300 group"
              >
                <motion.div
                  variants={iconSpin}
                  initial="rest"
                  whileHover="hover"
                  whileTap="tap"
                  className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-100 transition-colors"
                >
                  <item.icon className="w-5 h-5 text-primary-600" />
                </motion.div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">{item.title}</h4>
                  <p className="text-slate-500 text-sm mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </StaggeredGrid>
        </div>
      </section>

      {/* ═══ INTERACTIVE DEMO PREVIEW ═══ */}
      <section className="py-24 bg-gradient-to-br from-white via-cyan-50/40 to-primary-50/30 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection variant="flipUp" className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 rounded-full text-primary-600 text-sm font-semibold mb-4">
              <Monitor className="w-4 h-4" />
              Vista Previa
            </div>
            <h2 className="text-slate-900 mb-4 text-balance">
              Potente y facil de usar
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Diseña, analiza y exporta todo desde una misma plataforma intuitiva
            </p>
          </AnimatedSection>

          <AnimatedSection variant="rotateRight" delay={0.2}>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Play,
                  title: 'Constructor Drag & Drop',
                  desc: 'Arrastra preguntas, reordena secciones y configura escalas Likert con vista previa en tiempo real.',
                  gradient: 'from-blue-500 to-cyan-500',
                  features: ['10+ tipos de pregunta', 'Items inversos', 'Secciones ilimitadas']
                },
                {
                  icon: BarChart3,
                  title: 'Analisis Automatizado',
                  desc: 'Ejecuta pruebas de confiabilidad y analisis factorial con un solo clic. Resultados instantaneos.',
                  gradient: 'from-primary-500 to-cyan-600',
                  features: ['Alfa de Cronbach', 'KMO & Bartlett', 'Comunalidades']
                },
                {
                  icon: FileSpreadsheet,
                  title: 'Exporta Todo',
                  desc: 'Descarga datos en CSV, Excel o genera sintaxis SPSS lista para usar en tu investigacion.',
                  gradient: 'from-emerald-500 to-teal-500',
                  features: ['CSV / XLSX', 'Sintaxis SPSS', 'Ficha tecnica']
                },
              ].map((card, i) => (
                <motion.div
                  key={card.title}
                  whileHover={{ y: -8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="relative bg-white rounded-2xl border border-slate-200/80 p-8 group overflow-hidden"
                >
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${card.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  <motion.div
                    variants={iconHover}
                    initial="rest"
                    whileHover="hover"
                    whileTap="tap"
                    className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${card.gradient} text-white mb-6 shadow-lg`}
                  >
                    <card.icon className="w-7 h-7" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{card.title}</h3>
                  <p className="text-slate-500 leading-relaxed mb-5">{card.desc}</p>
                  <div className="space-y-2">
                    {card.features.map((f) => (
                      <div key={f} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        {f}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="py-20 bg-gradient-to-r from-primary-600 via-primary-500 to-cyan-500 relative overflow-hidden">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full filter blur-[80px]" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-300/10 rounded-full filter blur-[80px]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggeredGrid className="grid grid-cols-2 md:grid-cols-4 gap-8 md:divide-x md:divide-white/20">
            <StatItem value={10} suffix="+" label="Tipos de preguntas" icon={ClipboardList} color="from-blue-500 to-cyan-500" />
            <StatItem value={5} suffix="" label="Formatos de exportacion" icon={Download} color="from-emerald-500 to-teal-500" />
            <StatItem value={6} suffix="" label="Metodos de calculo" icon={TrendingUp} color="from-primary-500 to-cyan-600" />
            <StatItem value={100} suffix="%" label="Gratuito" icon={Star} color="from-amber-500 to-orange-500" />
          </StaggeredGrid>
        </div>
      </section>

      {/* ═══ QUESTION TYPES — MARQUEE ═══ */}
      <section className="py-24 bg-gradient-to-b from-cyan-50/60 via-white to-primary-50/40 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection variant="zoomIn" className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-50 rounded-full text-cyan-600 text-sm font-semibold mb-4">
              <GripVertical className="w-4 h-4" />
              Tipos de Pregunta
            </div>
            <h2 className="text-slate-900 mb-4">
              Todos los tipos que necesitas
            </h2>
            <p className="text-slate-500 text-lg">
              Desde escalas Likert hasta matrices complejas
            </p>
          </AnimatedSection>

          <QuestionTypesMarquee />
        </div>
      </section>

      {/* ═══ HOW IT WORKS — TIMELINE ═══ */}
      <section className="py-24 bg-gradient-to-br from-white via-primary-50/20 to-cyan-50/30 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection variant="slideRotate" className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full text-emerald-600 text-sm font-semibold mb-4">
              <Zap className="w-4 h-4" />
              Rapido y Sencillo
            </div>
            <h2 className="text-slate-900 mb-4">
              Como funciona
            </h2>
            <p className="text-slate-500 text-lg">
              De la idea al analisis en 4 simples pasos
            </p>
          </AnimatedSection>

          <HowItWorks />
        </div>
      </section>

      {/* ═══ SOCIAL PROOF ═══ */}
      <section className="py-24 bg-gradient-to-br from-primary-900 via-primary-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, rgba(255,255,255,0.05) 2px, transparent 0)`,
          backgroundSize: '50px 50px'
        }} />
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-primary-500/15 rounded-full filter blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 w-[250px] h-[250px] bg-cyan-500/10 rounded-full filter blur-[80px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection variant="fadeLeft" className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-primary-200 text-sm font-semibold mb-4 border border-white/10">
              <Award className="w-4 h-4" />
              Confiabilidad
            </div>
            <h2 className="text-white mb-4">
              Respaldado por la investigacion
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Herramientas con fundamento estadistico para resultados academicos confiables
            </p>
          </AnimatedSection>

          <StaggeredGrid className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Validacion Estadistica',
                desc: 'Todos los instrumentos son validados con Alfa de Cronbach, analisis factorial y pruebas de adecuacion muestral.',
                gradient: 'from-primary-500 to-cyan-500'
              },
              {
                icon: BookOpen,
                title: 'Estandares APA',
                desc: 'Resultados formateados siguiendo los estandares de la American Psychological Association para publicaciones.',
                gradient: 'from-cyan-500 to-primary-600'
              },
              {
                icon: Award,
                title: 'Respaldo Academico',
                desc: 'Desarrollado en la Facultad de Ingenieria Estadistica e Informatica de la Universidad Nacional del Altiplano.',
                gradient: 'from-emerald-500 to-teal-500'
              },
            ].map((card) => (
              <motion.div
                key={card.title}
                variants={staggerItem}
                whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300 } }}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 group"
              >
                <motion.div
                  variants={iconHover}
                  initial="rest"
                  whileHover="hover"
                  whileTap="tap"
                  className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${card.gradient} text-white mb-6 shadow-lg`}
                >
                  <card.icon className="w-7 h-7" />
                </motion.div>
                <h3 className="text-xl font-bold text-white mb-3">{card.title}</h3>
                <p className="text-slate-400 leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </StaggeredGrid>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="py-24 bg-gradient-to-br from-primary-700 via-primary-600 to-cyan-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, white 2px, transparent 0)`,
            backgroundSize: '50px 50px'
          }} />
        </div>
        <motion.div
          className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full filter blur-[100px]"
          animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full filter blur-[100px]"
          animate={{ x: [0, -40, 0], y: [0, -20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Sparkle particles */}
        {[
          { top: '20%', left: '10%', dur: 4, del: 0 },
          { top: '60%', left: '85%', dur: 5, del: 1 },
          { top: '30%', left: '70%', dur: 6, del: 2 },
          { top: '80%', left: '25%', dur: 4.5, del: 0.5 },
          { top: '15%', left: '55%', dur: 5.5, del: 1.5 },
        ].map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-white rounded-full"
            style={{ top: p.top, left: p.left }}
            animate={{ y: [-15, 15, -15], opacity: [0, 0.6, 0] }}
            transition={{ duration: p.dur, delay: p.del, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <AnimatedSection variant="zoomIn">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-8 border border-white/10">
              <Award className="w-4 h-4" />
              Herramienta gratuita para investigadores
            </div>
          </AnimatedSection>
          <AnimatedSection variant="rotateIn" delay={0.1}>
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-6 leading-tight">
              ¿Listo para comenzar tu investigacion?
            </h2>
          </AnimatedSection>
          <AnimatedSection delay={0.2}>
            <p className="text-lg text-primary-100 mb-10 max-w-2xl mx-auto">
              Crea tu cuenta gratuita y diseña tu primera encuesta con validacion estadistica en minutos
            </p>
          </AnimatedSection>
          <AnimatedSection delay={0.3}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
              className="inline-block"
            >
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-3 btn bg-white text-primary-600 hover:bg-slate-50 px-10 py-5 text-lg font-bold shadow-2xl shadow-black/20 hover:shadow-black/30"
              >
                <Sparkles className="w-5 h-5" />
                {user ? "Ir al Dashboard" : "Crear Cuenta Gratis"}
                <motion.span whileHover={{ x: 5 }} transition={{ type: 'spring', stiffness: 300 }}>
                  <ArrowRight className="w-5 h-5" />
                </motion.span>
              </Link>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="bg-slate-900 text-slate-400 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <motion.div
              className="flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
            >
              <img src="/logo.png" alt="SurveyLab" className="h-14 w-auto object-contain brightness-0 invert" />
            </motion.div>
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6 text-sm text-center">
              <span className="text-slate-400">Universidad Nacional del Altiplano</span>
              <span className="text-slate-600 hidden md:inline">|</span>
              <span className="text-slate-400">Facultad de Ingenieria Estadistica e Informatica</span>
            </div>
            <p className="text-sm text-slate-500">
              &copy; {new Date().getFullYear()} SurveyLab. Todos los derechos reservados.
            </p>
          </div>
          {/* Bottom separator */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-600">
              Plataforma de investigacion academica con validacion estadistica integrada
            </p>
          </div>
        </div>
      </footer>

      {/* ═══ BACK TO TOP ═══ */}
      {showBackToTop && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 z-50 w-12 h-12 bg-primary-600 text-white rounded-full shadow-lg shadow-primary-500/30 flex items-center justify-center hover:bg-primary-700 transition-colors"
        >
          <ChevronUp className="w-5 h-5" />
        </motion.button>
      )}
    </div>
  );
}

// ─── Sub-Components ──────────────────────────────────────────────────────────

function StaggeredGrid({ children, className }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      variants={staggerContainer}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function FeatureCard({ icon, title, description, gradient, features }) {
  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -8, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
      className="bg-white rounded-2xl shadow-sm border border-slate-100/80 p-8 group relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      <motion.div
        variants={iconHover}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} text-white mb-6 shadow-lg`}
      >
        {icon}
      </motion.div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-500 leading-relaxed mb-5">{description}</p>
      <div className="flex flex-wrap gap-2">
        {features.map((f) => (
          <span key={f} className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-50 rounded-lg text-xs font-medium text-slate-600">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            {f}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

function StatItem({ value, suffix, label, icon: Icon, color }) {
  const [count, ref] = useCountUp(value);

  return (
    <motion.div
      ref={ref}
      variants={staggerItem}
      whileHover={{ scale: 1.05 }}
      className="text-center group cursor-default px-4"
    >
      <motion.div
        variants={iconHover}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm mb-3 shadow-md"
      >
        <Icon className="w-6 h-6 text-white" />
      </motion.div>
      <div className="text-4xl sm:text-5xl font-black text-white mb-1">
        {count}{suffix}
      </div>
      <div className="text-white/70 font-medium">{label}</div>
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: '100%' }}
        viewport={{ once: true }}
        transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
        className="h-1 bg-white/40 rounded-full mt-3 mx-auto max-w-[80px]"
      />
    </motion.div>
  );
}

const questionTypes = [
  { name: 'Escala Likert', icon: BarChart2, color: 'text-blue-600 bg-blue-50 border-blue-200', description: 'Mide grado de acuerdo: "Totalmente de acuerdo" a "Totalmente en desacuerdo"' },
  { name: 'Opcion Multiple', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', description: 'Selecciona varias respuestas de una lista de opciones disponibles' },
  { name: 'Seleccion Unica', icon: Target, color: 'text-violet-600 bg-violet-50 border-violet-200', description: 'Solo una respuesta posible entre varias alternativas' },
  { name: 'Matriz Likert', icon: PieChart, color: 'text-orange-600 bg-orange-50 border-orange-200', description: 'Evalua multiples items con la misma escala en formato tabla' },
  { name: 'Texto Abierto', icon: AlignLeft, color: 'text-cyan-600 bg-cyan-50 border-cyan-200', description: 'Respuesta libre de texto corto para opiniones o datos' },
  { name: 'Numerico', icon: Hash, color: 'text-pink-600 bg-pink-50 border-pink-200', description: 'Acepta solo valores numericos: edad, cantidad, porcentaje' },
  { name: 'Fecha', icon: Calendar, color: 'text-amber-600 bg-amber-50 border-amber-200', description: 'Selector de calendario para registrar fechas precisas' },
  { name: 'Ranking', icon: ListOrdered, color: 'text-cyan-600 bg-cyan-50 border-cyan-200', description: 'Ordena opciones por preferencia de mayor a menor' },
  { name: 'Email', icon: Mail, color: 'text-red-600 bg-red-50 border-red-200', description: 'Campo validado para recolectar correos electronicos' },
  { name: 'Texto Largo', icon: Type, color: 'text-teal-600 bg-teal-50 border-teal-200', description: 'Area de texto expandida para respuestas detalladas' },
];

function QuestionTypeCard({ type }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -4 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative flex items-center gap-3 px-5 py-4 bg-white rounded-2xl border border-slate-200/60 hover:border-primary-300 hover:shadow-xl shadow-sm transition-colors duration-300 group cursor-default flex-shrink-0 w-[260px]"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <motion.div
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${type.color} shadow-sm`}
      >
        <type.icon className="w-5 h-5" />
      </motion.div>
      <span className="font-semibold text-sm text-slate-700 whitespace-nowrap">{type.name}</span>

      {/* Tooltip above */}
      <motion.div
        initial={{ opacity: 0, y: 6, scale: 0.96 }}
        animate={showTooltip ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 6, scale: 0.96 }}
        transition={{ duration: 0.18 }}
        className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 px-4 py-2.5 bg-slate-900 text-white text-xs rounded-xl whitespace-normal w-60 text-center shadow-xl pointer-events-none z-50 leading-relaxed"
      >
        {type.description}
        <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-transparent border-t-slate-900" />
      </motion.div>
    </motion.div>
  );
}

function QuestionTypesMarquee() {
  const [isMobile, setIsMobile] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const row1 = questionTypes.slice(0, 5);
  const row2 = questionTypes.slice(5);

  if (isMobile) {
    return (
      <StaggeredGrid className="grid grid-cols-2 gap-3">
        {questionTypes.map((type) => (
          <motion.div
            key={type.name}
            variants={staggerItem}
            whileHover={{ scale: 1.03 }}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200/60 group text-center"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${type.color}`}>
              <type.icon className="w-5 h-5" />
            </div>
            <span className="font-semibold text-xs text-slate-700">{type.name}</span>
            <span className="text-[10px] text-slate-400 leading-tight">{type.description}</span>
          </motion.div>
        ))}
      </StaggeredGrid>
    );
  }

  const marqueeBaseStyle = {
    display: 'flex',
    gap: '1.25rem',
    width: 'max-content',
    willChange: 'transform',
  };

  return (
    <div
      ref={ref}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {isInView && (
        <div className="space-y-5 pt-20 pb-4" style={{ overflowX: 'clip', overflowY: 'visible' }}>
          {/* Row 1 - scrolls left */}
          <div
            style={{
              ...marqueeBaseStyle,
              animation: 'marquee-scroll 35s linear infinite',
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            {[...row1, ...row1, ...row1, ...row1].map((type, i) => (
              <QuestionTypeCard key={`r1-${i}`} type={type} />
            ))}
          </div>
          {/* Row 2 - scrolls right */}
          <div
            style={{
              ...marqueeBaseStyle,
              animation: 'marquee-scroll-reverse 40s linear infinite',
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            {[...row2, ...row2, ...row2, ...row2].map((type, i) => (
              <QuestionTypeCard key={`r2-${i}`} type={type} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const steps = [
  { step: '01', title: 'Diseña', desc: 'Crea tu encuesta con el constructor visual drag & drop', icon: ClipboardList, color: 'from-blue-500 to-cyan-500' },
  { step: '02', title: 'Distribuye', desc: 'Comparte por enlace o codigo QR automaticamente', icon: QrCode, color: 'from-primary-500 to-cyan-500' },
  { step: '03', title: 'Recolecta', desc: 'Recibe respuestas en tiempo real desde cualquier dispositivo', icon: Users, color: 'from-cyan-500 to-primary-600' },
  { step: '04', title: 'Analiza', desc: 'Calcula confiabilidad, factorial y exporta resultados', icon: BarChart3, color: 'from-emerald-500 to-teal-500' },
];

function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <div ref={ref}>
      {/* Desktop: horizontal timeline */}
      <div className="hidden md:block relative">
        {/* Animated line */}
        <motion.div
          initial={{ width: 0 }}
          animate={isInView ? { width: '100%' } : { width: 0 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="absolute top-[60px] left-0 h-0.5 bg-gradient-to-r from-blue-400 via-primary-400 to-emerald-400"
        />

        <div className="grid grid-cols-4 gap-6 relative">
          {steps.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.6, delay: 0.3 + i * 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative group text-center"
            >
              {/* Node on the line */}
              <motion.div
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : { scale: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.5 + i * 0.25 }}
                className="relative z-10 mx-auto mb-8"
              >
                <motion.div
                  variants={iconHover}
                  initial="rest"
                  whileHover="hover"
                  whileTap="tap"
                  className={`inline-flex items-center justify-center w-[72px] h-[72px] rounded-2xl bg-gradient-to-br ${item.color} text-white shadow-xl`}
                >
                  <item.icon className="w-8 h-8" />
                </motion.div>
                {/* Step number badge */}
                <div className="absolute -top-2 -right-2 w-7 h-7 bg-white rounded-full shadow-md flex items-center justify-center">
                  <span className="text-xs font-black text-primary-600">{item.step}</span>
                </div>
              </motion.div>

              <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>

              {/* Animated arrow */}
              {i < 3 && (
                <motion.div
                  className="absolute top-[46px] -right-3 z-20 hidden md:block"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ChevronRight className="w-6 h-6 text-primary-400" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mobile: vertical timeline */}
      <div className="md:hidden relative pl-12">
        {/* Vertical line */}
        <motion.div
          initial={{ height: 0 }}
          animate={isInView ? { height: '100%' } : { height: 0 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="absolute left-[22px] top-0 w-0.5 bg-gradient-to-b from-blue-400 via-primary-400 to-emerald-400"
        />

        <div className="space-y-10">
          {steps.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.2 }}
              className="relative"
            >
              {/* Node */}
              <motion.div
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : { scale: 0 }}
                transition={{ type: 'spring', stiffness: 300, delay: 0.4 + i * 0.2 }}
                className={`absolute -left-12 w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg`}
              >
                <item.icon className="w-5 h-5" />
              </motion.div>
              <div>
                <span className="text-xs font-bold text-primary-400 tracking-widest uppercase">Paso {item.step}</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{item.title}</h3>
                <p className="text-slate-500 text-sm mt-1">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
