import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket, RefreshCw, Clock, Loader2, Infinity, Sparkles,
  ChevronLeft, ChevronRight, Calendar, CalendarClock, Timer
} from 'lucide-react';
import Modal from './Modal';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];
const DAYS_HEADER = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

/* ───────────────────── Mini Calendar ───────────────────── */
function MiniCalendar({ selectedDate, onSelect, minDate }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const min = minDate ? new Date(minDate + 'T00:00') : today;
  min.setHours(0, 0, 0, 0);

  const [view, setView] = useState(() => {
    if (selectedDate) {
      const d = new Date(selectedDate + 'T00:00');
      return { year: d.getFullYear(), month: d.getMonth() };
    }
    return { year: min.getFullYear(), month: min.getMonth() };
  });
  const [dir, setDir] = useState(0);

  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const firstDay = (new Date(view.year, view.month, 1).getDay() + 6) % 7;

  const cells = useMemo(() => {
    const arr = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    return arr;
  }, [daysInMonth, firstDay]);

  const prev = () => { setDir(-1); setView(v => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 }); };
  const next = () => { setDir(1);  setView(v => v.month === 11 ? { year: v.year + 1, month: 0 }  : { ...v, month: v.month + 1 }); };

  const disabled = (day) => {
    if (!day) return true;
    const d = new Date(view.year, view.month, day); d.setHours(0, 0, 0, 0);
    return d < min;
  };
  const selected = (day) => {
    if (!day || !selectedDate) return false;
    const s = new Date(selectedDate + 'T00:00');
    return s.getFullYear() === view.year && s.getMonth() === view.month && s.getDate() === day;
  };
  const isToday = (day) => day && today.getFullYear() === view.year && today.getMonth() === view.month && today.getDate() === day;

  const pick = (day) => {
    if (disabled(day)) return;
    const m = String(view.month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onSelect(`${view.year}-${m}-${d}`);
  };

  const canPrev = view.year > min.getFullYear() || (view.year === min.getFullYear() && view.month > min.getMonth());

  return (
    <div className="select-none">
      <div className="flex items-center justify-between mb-2">
        <button onClick={prev} disabled={!canPrev}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-700 disabled:opacity-25 disabled:cursor-not-allowed">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-bold text-slate-900">{MONTHS[view.month]} {view.year}</span>
        <button onClick={next} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-700">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 mb-1">
        {DAYS_HEADER.map(d => (
          <span key={d} className="text-center text-[10px] font-bold text-slate-600 uppercase tracking-wider py-1">{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-[2px]">
        {cells.map((day, i) => (
          <div key={i} className="aspect-square flex items-center justify-center">
            {day !== null && (
              <button
                onClick={() => pick(day)}
                disabled={disabled(day)}
                className={`w-8 h-8 rounded-full text-xs font-semibold relative flex items-center justify-center transition-all duration-150
                  ${selected(day)
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-300/50 scale-110'
                    : isToday(day)
                      ? 'ring-2 ring-primary-400 text-primary-700 font-bold bg-primary-50'
                      : disabled(day)
                        ? 'text-slate-300 cursor-not-allowed'
                        : 'text-slate-800 hover:bg-primary-100 hover:text-primary-700'
                  }`}
              >
                {day}
                {isToday(day) && !selected(day) && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-500" />
                )}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────── Animated Clock ───────────────────── */
function AnimatedClock({ hour, minute }) {
  const cx = 60, cy = 60, r = 48;
  const hAngle = ((hour % 12) * 30 + minute * 0.5) * (Math.PI / 180);
  const mAngle = (minute * 6) * (Math.PI / 180);

  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 120 120" className="w-28 h-28" style={{ filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.1))' }}>
        <circle cx={cx} cy={cy} r={r + 2} fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={r} fill="#ffffff" />
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i * 6) * (Math.PI / 180);
          const isHour = i % 5 === 0;
          const len = isHour ? 7 : 3;
          return (
            <line key={i}
              x1={cx + Math.sin(a) * (r - 2)} y1={cy - Math.cos(a) * (r - 2)}
              x2={cx + Math.sin(a) * (r - 2 - len)} y2={cy - Math.cos(a) * (r - 2 - len)}
              stroke={isHour ? '#334155' : '#cbd5e1'} strokeWidth={isHour ? 1.8 : 0.8} strokeLinecap="round"
            />
          );
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const n = i === 0 ? 12 : i;
          const a = (i * 30) * (Math.PI / 180);
          return (
            <text key={n} x={cx + Math.sin(a) * (r - 15)} y={cy - Math.cos(a) * (r - 15) + 1}
              textAnchor="middle" dominantBaseline="central"
              fill="#1e293b" style={{ fontSize: '9px', fontWeight: 700 }}>
              {n}
            </text>
          );
        })}
        <motion.line x1={cx} y1={cy}
          animate={{ x2: cx + Math.sin(mAngle) * 34, y2: cy - Math.cos(mAngle) * 34 }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          stroke="#38a89e" strokeWidth="2.5" strokeLinecap="round" />
        <motion.line x1={cx} y1={cy}
          animate={{ x2: cx + Math.sin(hAngle) * 22, y2: cy - Math.cos(hAngle) * 22 }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="4" fill="#38a89e" />
        <circle cx={cx} cy={cy} r="1.5" fill="#ffffff" />
      </svg>
    </div>
  );
}

/* ───────────────────── Time Picker ───────────────────── */
function TimePicker({ hour, minute, onHourChange, onMinuteChange }) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

  return (
    <div className="space-y-3">
      <AnimatedClock hour={hour} minute={minute} />
      <div className="flex items-center justify-center gap-1 bg-slate-800 rounded-lg py-2 px-4 w-fit mx-auto">
        <span className="text-2xl font-bold text-white tabular-nums">{String(hour).padStart(2, '0')}</span>
        <span className="text-2xl font-bold text-cyan-400 animate-pulse">:</span>
        <span className="text-2xl font-bold text-white tabular-nums">{String(minute).padStart(2, '0')}</span>
      </div>
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1 block">Hora</label>
          <select value={hour} onChange={(e) => onHourChange(Number(e.target.value))}
            className="input text-center text-sm font-bold text-slate-900 py-2 cursor-pointer">
            {hours.map(h => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
          </select>
        </div>
        <div className="flex-1">
          <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1 block">Minuto</label>
          <select value={minute} onChange={(e) => onMinuteChange(Number(e.target.value))}
            className="input text-center text-sm font-bold text-slate-900 py-2 cursor-pointer">
            {minutes.map(m => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Date + Time Picker Card ───────────── */
function DateTimePicker({ label, icon: Icon, iconColor, date, hour, minute, onDateChange, onHourChange, onMinuteChange, minDate }) {
  return (
    <div className="bg-white rounded-xl border border-slate-300 p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-4 h-4 ${iconColor}`} />
        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">{label}</span>
      </div>
      <MiniCalendar selectedDate={date} onSelect={onDateChange} minDate={minDate} />
      <div className="border-t border-slate-200 mt-3 pt-3">
        <TimePicker hour={hour} minute={minute} onHourChange={onHourChange} onMinuteChange={onMinuteChange} />
      </div>
    </div>
  );
}

/* ───────────────────── Publish Modal ───────────────────── */
export default function PublishModal({
  isOpen,
  onClose,
  isReopen = false,
  onConfirm,
  loading = false
}) {
  // 'indefinite' | 'deadline' | 'scheduled'
  const [mode, setMode] = useState('indefinite');

  const [endDate, setEndDate] = useState('');
  const [endHour, setEndHour] = useState(23);
  const [endMinute, setEndMinute] = useState(55);

  const [startDate, setStartDate] = useState('');
  const [startHour, setStartHour] = useState(8);
  const [startMinute, setStartMinute] = useState(0);

  const [schedTab, setSchedTab] = useState('start');

  useEffect(() => {
    if (isOpen) {
      setMode('indefinite');
      setEndDate('');
      setEndHour(23);
      setEndMinute(55);
      setStartDate('');
      setStartHour(8);
      setStartMinute(0);
      setSchedTab('start');
    }
  }, [isOpen]);

  const buildBody = () => {
    if (mode === 'indefinite') return {};
    if (mode === 'deadline') {
      if (!endDate) return null;
      return { endDate: `${endDate}T${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}` };
    }
    if (!startDate || !endDate) return null;
    return {
      startDate: `${startDate}T${String(startHour).padStart(2, '0')}:${String(startMinute).padStart(2, '0')}`,
      endDate: `${endDate}T${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`
    };
  };

  const body = buildBody();
  const confirmDisabled = loading || body === null;

  const handleConfirm = () => {
    if (body === null) return;
    onConfirm(body);
  };

  const fmtDate = (d) => {
    try { return new Date(d + 'T00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
    catch { return ''; }
  };
  const fmtTime = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  const modes = [
    {
      id: 'indefinite',
      icon: Infinity,
      iconActive: 'text-primary-600',
      iconInactive: 'text-slate-400',
      title: 'Abrir ahora - Indefinido',
      desc: 'Se abre inmediatamente y permanece abierta hasta cerrarla manualmente'
    },
    {
      id: 'deadline',
      icon: Clock,
      iconActive: 'text-amber-600',
      iconInactive: 'text-slate-400',
      title: 'Abrir ahora - Con fecha limite',
      desc: 'Se abre inmediatamente y se cierra en la fecha indicada'
    },
    {
      id: 'scheduled',
      icon: CalendarClock,
      iconActive: 'text-emerald-600',
      iconInactive: 'text-slate-400',
      title: 'Programar apertura',
      desc: 'Se abre y se cierra en las fechas y horas que determines'
    }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isReopen ? 'Reabrir Encuesta' : 'Publicar Encuesta'}
      icon={isReopen ? <RefreshCw className="w-5 h-5" /> : <Rocket className="w-5 h-5" />}
    >
      <div className="space-y-4">

        <p className="text-slate-600 text-sm">
          {isReopen
            ? 'La encuesta se reabrira y volvera a aceptar respuestas. Configura como quieres abrirla:'
            : 'Tu encuesta estara disponible para recibir respuestas. Elige como publicarla:'}
        </p>

        {/* ── Mode options ── */}
        {modes.map(({ id, icon: MIcon, iconActive, iconInactive, title, desc }) => (
          <button key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`w-full flex items-center gap-4 p-3.5 border-2 rounded-xl cursor-pointer transition-all duration-200 text-left ${
              mode === id ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'
            }`}>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
              mode === id ? 'border-primary-500' : 'border-slate-300'
            }`}>
              {mode === id && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
            </div>
            <div className="flex items-center gap-3 min-w-0">
              <MIcon className={`w-5 h-5 flex-shrink-0 transition-colors duration-300 ${mode === id ? iconActive : iconInactive}`} />
              <div className="min-w-0">
                <span className="font-semibold text-sm text-slate-900 block">{title}</span>
                <p className="text-xs text-slate-500 leading-snug">{desc}</p>
              </div>
            </div>
          </button>
        ))}

        {/* ── Date/Time pickers ── */}

        {/* Mode: deadline */}
        {mode === 'deadline' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <DateTimePicker
              label="Fecha y hora de cierre"
              icon={Clock}
              iconColor="text-amber-600"
              date={endDate}
              hour={endHour}
              minute={endMinute}
              onDateChange={setEndDate}
              onHourChange={setEndHour}
              onMinuteChange={setEndMinute}
            />
          </motion.div>
        )}

        {/* Mode: scheduled */}
        {mode === 'scheduled' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
            className="space-y-3">

            {/* Tab buttons */}
            <div className="flex bg-slate-100 rounded-lg p-1 gap-1">
              {[
                { key: 'start', label: 'Inicio', icon: Rocket, color: 'text-emerald-600' },
                { key: 'end', label: 'Cierre', icon: Timer, color: 'text-red-600' }
              ].map(tab => (
                <button key={tab.key}
                  type="button"
                  onClick={() => setSchedTab(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-bold transition-all duration-200 ${
                    schedTab === tab.key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}>
                  <tab.icon className={`w-4 h-4 ${schedTab === tab.key ? tab.color : ''}`} />
                  {tab.label}
                  {tab.key === 'start' && startDate && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-semibold">
                      {fmtDate(startDate)}
                    </span>
                  )}
                  {tab.key === 'end' && endDate && (
                    <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-semibold">
                      {fmtDate(endDate)}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {schedTab === 'start' && (
              <DateTimePicker
                label="Fecha y hora de apertura"
                icon={Rocket}
                iconColor="text-emerald-600"
                date={startDate}
                hour={startHour}
                minute={startMinute}
                onDateChange={setStartDate}
                onHourChange={setStartHour}
                onMinuteChange={setStartMinute}
              />
            )}
            {schedTab === 'end' && (
              <DateTimePicker
                label="Fecha y hora de cierre"
                icon={Timer}
                iconColor="text-red-600"
                date={endDate}
                hour={endHour}
                minute={endMinute}
                onDateChange={setEndDate}
                onHourChange={setEndHour}
                onMinuteChange={setEndMinute}
                minDate={startDate}
              />
            )}
          </motion.div>
        )}

        {/* ── Summary ── */}
        {mode === 'deadline' && endDate && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3">
            <Clock className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-800">
              Se abrira <strong>ahora</strong> y se cerrara el{' '}
              <strong>{fmtDate(endDate)}</strong> a las <strong>{fmtTime(endHour, endMinute)}</strong>
            </p>
          </div>
        )}

        {mode === 'scheduled' && startDate && endDate && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-start gap-3">
            <CalendarClock className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-emerald-800">
              Se abrira el <strong>{fmtDate(startDate)}</strong> a las <strong>{fmtTime(startHour, startMinute)}</strong>
              {' '}y se cerrara el <strong>{fmtDate(endDate)}</strong> a las <strong>{fmtTime(endHour, endMinute)}</strong>
            </p>
          </div>
        )}

        {mode === 'scheduled' && startDate && !endDate && (
          <div className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 flex items-start gap-3">
            <Timer className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-600">
              Apertura: <strong>{fmtDate(startDate)}</strong> a las <strong>{fmtTime(startHour, startMinute)}</strong>
              {' '}&mdash; Selecciona la fecha de cierre en la pestana <strong>Cierre</strong>
            </p>
          </div>
        )}

        {/* ── Action buttons ── */}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={confirmDisabled}
            className="btn-success flex-1"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Procesando...</>
            ) : isReopen ? (
              <><RefreshCw className="w-4 h-4" /> Reabrir</>
            ) : (
              <><Sparkles className="w-4 h-4" /> {mode === 'scheduled' ? 'Programar' : 'Publicar'}</>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
