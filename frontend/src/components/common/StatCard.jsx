import { TrendingUp, TrendingDown } from 'lucide-react'

export default function StatCard({ label, value, delta, deltaDir, icon: Icon, color = 'text-gray-900' }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500 uppercase tracking-wide font-medium">{label}</span>
        {Icon && <Icon size={16} className="text-gray-400" />}
      </div>
      <div className={`text-2xl font-semibold ${color}`}>{value}</div>
      {delta && (
        <div className={`flex items-center gap-1 text-xs mt-1 ${deltaDir === 'up' ? 'text-success' : 'text-danger'}`}>
          {deltaDir === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {delta}
        </div>
      )}
    </div>
  )
}
