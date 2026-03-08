import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Info } from 'lucide-react';

export default function ScreePlot({ eigenvalues = [] }) {
  if (!eigenvalues.length) return null;

  const data = eigenvalues.map((val, idx) => ({
    component: `C${idx + 1}`,
    eigenvalue: parseFloat(val.toFixed(3)),
  }));

  const factorsAboveOne = eigenvalues.filter(v => v >= 1).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Scree Plot</h4>
        <span className="badge-primary text-xs">
          {factorsAboveOne} factor{factorsAboveOne !== 1 ? 'es' : ''} con autovalor &gt; 1
        </span>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 p-4">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="eigenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38a89e" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#38a89e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="component" tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" label={{ value: 'Autovalor', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#94a3b8' } }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                padding: '8px 12px',
              }}
              formatter={(value) => [value, 'Autovalor']}
            />
            <ReferenceLine y={1} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: 'Kaiser (=1)', position: 'right', style: { fontSize: 11, fill: '#f59e0b' } }} />
            <Area type="monotone" dataKey="eigenvalue" stroke="#38a89e" fill="url(#eigenGradient)" strokeWidth={2} />
            <Line type="monotone" dataKey="eigenvalue" stroke="#38a89e" strokeWidth={2.5} dot={{ r: 5, fill: '#38a89e', stroke: 'white', strokeWidth: 2 }} activeDot={{ r: 7, fill: '#2a8a82' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
        <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
        <span>La linea amarilla punteada marca el criterio Kaiser (autovalor = 1). Los componentes por encima se retienen.</span>
      </div>
    </div>
  );
}
