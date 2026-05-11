'use client';

import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts';

const STATUS_LABELS: Record<string, string> = {
  PROPOSED: 'Đề xuất',
  REVIEWING: 'Đang xét duyệt',
  IN_PROGRESS: 'Đang thực hiện',
  COMPLETED: 'Hoàn thành',
  REJECTED: 'Từ chối',
};

const STATUS_COLORS: Record<string, string> = {
  PROPOSED: '#f59e0b',
  REVIEWING: '#3b82f6',
  IN_PROGRESS: '#6366f1',
  COMPLETED: '#10b981',
  REJECTED: '#ef4444',
};

const PIE_COLORS = ['#f59e0b', '#3b82f6', '#6366f1', '#10b981', '#ef4444', '#0ea5e9', '#14b8a6'];

interface ChartProps {
  statusDistribution: { name: string; value: number }[];
  departmentDistribution: { name: string; count: number }[];
  yearlyTrend: { year: string; count: number }[];
}

const cardStyle: React.CSSProperties = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-lg)',
  padding: '24px',
  cursor: 'default',
};

const titleStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  marginBottom: 20,
  color: 'var(--text-primary)',
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#0f172a', border: '1px solid rgba(148,163,184,0.15)', borderRadius: 10,
      padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
    }}>
      <p style={{ color: '#94a3b8', fontSize: 11, margin: 0 }}>{label || payload[0]?.name}</p>
      <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: '4px 0 0' }}>
        {payload[0]?.value ?? payload[0]?.payload?.count} đề tài
      </p>
    </div>
  );
};

const PieTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div style={{
      background: '#0f172a', border: '1px solid rgba(148,163,184,0.15)', borderRadius: 10,
      padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
    }}>
      <p style={{ color: '#94a3b8', fontSize: 11, margin: 0 }}>
        {STATUS_LABELS[d.name] || d.name}
      </p>
      <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: '4px 0 0' }}>
        {d.value} đề tài ({((d.value / d.payload.total) * 100).toFixed(0)}%)
      </p>
    </div>
  );
};

export default function DashboardCharts({ statusDistribution, departmentDistribution, yearlyTrend }: ChartProps) {
  const total = statusDistribution.reduce((s, d) => s + d.value, 0);
  const pieData = statusDistribution.map(d => ({ ...d, total }));

  if (total === 0 && departmentDistribution.length === 0) return null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 20 }}>
      {/* Pie Chart: Trạng thái */}
      <div className="animate-fade-up" style={{ ...cardStyle, animationDelay: '0.1s' }}>
        <div style={titleStyle}>📊 Phân bổ theo trạng thái</div>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
              animationBegin={0}
              animationDuration={1200}
              animationEasing="ease-out"
            >
              {pieData.map((entry, i) => (
                <Cell key={i} fill={STATUS_COLORS[entry.name] || PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<PieTooltip />} />
            <Legend
              formatter={(value: string) => (
                <span style={{ color: '#94a3b8', fontSize: 11 }}>
                  {STATUS_LABELS[value] || value}
                </span>
              )}
              iconSize={8}
              wrapperStyle={{ fontSize: 11 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart: Theo khoa */}
      <div className="animate-fade-up" style={{ ...cardStyle, animationDelay: '0.2s' }}>
        <div style={titleStyle}>🏢 Đề tài theo đơn vị</div>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={departmentDistribution} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(148,163,184,0.12)' }}
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={40} animationBegin={200} animationDuration={1000} animationEasing="ease-out">
              {departmentDistribution.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Area Chart: Xu hướng */}
      <div className="animate-fade-up" style={{ ...cardStyle, animationDelay: '0.3s' }}>
        <div style={titleStyle}>📈 Xu hướng NCKH theo năm</div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={yearlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
            <XAxis
              dataKey="year"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(148,163,184,0.12)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#3b82f6"
              strokeWidth={2.5}
              fill="url(#areaGrad)"
              dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
              animationBegin={400}
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
