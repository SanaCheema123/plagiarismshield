import { useQuery } from '@tanstack/react-query'
import { ScanLine, AlertTriangle, Files, Bot, BadgeCheck, BarChart2 } from 'lucide-react'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import StatCard from '../components/common/StatCard'
import SimilarityBadge from '../components/common/SimilarityBadge'
import { getDashboardStats } from '../services/plagiarismService'

const COLORS = ['#e24b4a', '#ef9f27', '#97c459', '#378add']

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
    placeholderData: {
      total_scans: 2453, average_similarity: 28.45, high_similarity_count: 312,
      documents_compared: 5672, ai_content_pct: 32, unique_content_pct: 71.55,
      recent_scans: [
        { name: 'AI in Education.docx', similarity: 23.45, label: 'Low', date: 'May 16' },
        { name: 'Research Paper.pdf',   similarity: 78.90, label: 'High', date: 'May 16' },
        { name: 'Project Report.docx',  similarity: 45.23, label: 'Medium', date: 'May 15' },
        { name: 'Thesis Chapter 1.docx',similarity: 12.14, label: 'Unique', date: 'May 15' },
        { name: 'Marketing Strategy.pdf',similarity: 67.81, label: 'Medium', date: 'May 14' },
      ],
      top_sources: [
        { url: 'www.researchpaper.com', pct: 32.67 },
        { url: 'www.academicjournal.org', pct: 28.14 },
        { url: 'www.wikipedia.org', pct: 21.43 },
        { url: 'www.coursehero.com', pct: 18.92 },
        { url: 'www.scribd.com', pct: 15.78 },
      ],
      similarity_distribution: { high: 312, medium: 865, low: 657, unique: 619 },
      trend_data: [
        { date: 'May 10', avg_similarity: 35 }, { date: 'May 11', avg_similarity: 52 },
        { date: 'May 12', avg_similarity: 28 }, { date: 'May 13', avg_similarity: 61 },
        { date: 'May 14', avg_similarity: 45 }, { date: 'May 15', avg_similarity: 38 },
        { date: 'May 16', avg_similarity: 55 },
      ],
    },
  })

  const distData = stats ? [
    { name: 'High', value: stats.similarity_distribution?.high ?? 312 },
    { name: 'Medium', value: stats.similarity_distribution?.medium ?? 865 },
    { name: 'Low', value: stats.similarity_distribution?.low ?? 657 },
    { name: 'Unique', value: stats.similarity_distribution?.unique ?? 619 },
  ] : []

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-1">Dashboard</h1>
      <p className="text-sm text-gray-500 mb-5">Overview of your scans and document analysis</p>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-5">
        <StatCard label="Total Scans"      value={stats?.total_scans?.toLocaleString()} icon={ScanLine} delta="18.6% vs last month" deltaDir="up" />
        <StatCard label="Avg Similarity"   value={`${stats?.average_similarity}%`} color="text-warning" icon={BarChart2} delta="5.3% vs last month" deltaDir="down" />
        <StatCard label="High Similarity"  value={stats?.high_similarity_count} color="text-danger" icon={AlertTriangle} delta="12.8% vs last month" deltaDir="up" />
        <StatCard label="Docs Compared"    value={stats?.documents_compared?.toLocaleString()} icon={Files} delta="15.7% vs last month" deltaDir="up" />
        <StatCard label="AI Content"       value={`${stats?.ai_content_pct}%`} icon={Bot} />
        <StatCard label="Unique Content"   value={`${stats?.unique_content_pct}%`} color="text-success" icon={BadgeCheck} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Similarity distribution</h3>
          <div className="flex items-center gap-6">
            <div className="relative w-36 h-36 flex-shrink-0">
              <PieChart width={144} height={144}>
                <Pie data={distData} cx={68} cy={68} innerRadius={48} outerRadius={68} dataKey="value" strokeWidth={0}>
                  {distData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-semibold">{stats?.average_similarity}%</span>
                <span className="text-xs text-gray-400">Average</span>
              </div>
            </div>
            <ul className="space-y-2 text-xs flex-1">
              {[
                { label: 'High (70–100%)', count: stats?.similarity_distribution?.high, color: '#e24b4a' },
                { label: 'Medium (30–70%)', count: stats?.similarity_distribution?.medium, color: '#ef9f27' },
                { label: 'Low (10–30%)', count: stats?.similarity_distribution?.low, color: '#97c459' },
                { label: 'Unique (0–10%)', count: stats?.similarity_distribution?.unique, color: '#378add' },
              ].map((r) => (
                <li key={r.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
                    {r.label}
                  </span>
                  <span className="font-medium">{r.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Similarity trend — last 7 days</h3>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={stats?.trend_data ?? []}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v) => [`${v}%`, 'Avg similarity']} />
              <Line type="monotone" dataKey="avg_similarity" stroke="#1a3a5c" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tables row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Recent scans</h3>
          <table className="w-full text-xs">
            <thead><tr className="text-gray-400 border-b border-gray-100">
              <th className="text-left pb-2 font-normal">Document</th>
              <th className="text-left pb-2 font-normal">Similarity</th>
              <th className="text-left pb-2 font-normal">Status</th>
              <th className="text-left pb-2 font-normal">Date</th>
            </tr></thead>
            <tbody>
              {(stats?.recent_scans ?? []).map((s, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td className="py-2 text-gray-700 max-w-[140px] truncate">{s.name}</td>
                  <td className="py-2 font-medium">{s.similarity}%</td>
                  <td className="py-2"><SimilarityBadge label={s.label} /></td>
                  <td className="py-2 text-gray-400">{s.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Top matching sources</h3>
          <ul className="space-y-2.5">
            {(stats?.top_sources ?? []).map((s, i) => (
              <li key={i} className="flex items-center gap-3 text-xs">
                <span className="w-5 h-5 rounded bg-gray-100 flex items-center justify-center font-medium text-gray-500 flex-shrink-0">{i + 1}</span>
                <span className="flex-1 text-gray-600 truncate">{s.url}</span>
                <span className="font-semibold">{s.pct}%</span>
                <div className="w-20 bg-gray-100 rounded h-1.5 overflow-hidden flex-shrink-0">
                  <div className="bg-brand h-1.5 rounded" style={{ width: `${(s.pct / 35) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
