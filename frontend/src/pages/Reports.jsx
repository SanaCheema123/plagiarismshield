import { useQuery } from '@tanstack/react-query'
import { FileText, Download, Eye } from 'lucide-react'
import { listResults } from '../services/plagiarismService'
import SimilarityBadge from '../components/common/SimilarityBadge'

export default function Reports() {
  const { data: results = [] } = useQuery({ queryKey: ['results'], queryFn: listResults })
  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Reports</h1>
      <p className="text-sm text-gray-500 mb-5">Download and manage your scan reports</p>
      <div className="space-y-2">
        {results.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0"><FileText size={20} className="text-brand" /></div>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-800">{r.document?.original_name ?? `Scan #${r.id}`}</div>
              <div className="text-xs text-gray-400">{(r.overall_similarity * 100).toFixed(1)}% similarity · {new Date(r.scanned_at).toLocaleDateString()}</div>
            </div>
            <SimilarityBadge label={r.similarity_label} />
            <div className="flex gap-2">
              <button className="flex items-center gap-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50"><Eye size={12} /> View</button>
              <button className="flex items-center gap-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50"><Download size={12} /> PDF</button>
            </div>
          </div>
        ))}
        {!results.length && <p className="text-sm text-gray-400 text-center mt-10">No reports yet. Run a scan to generate one.</p>}
      </div>
    </div>
  )
}
