import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { compareDocuments, getDocuments } from '../services/plagiarismService'
import SimilarityBadge from '../components/common/SimilarityBadge'
import toast from 'react-hot-toast'

export default function Comparison() {
  const { data: docs = [] } = useQuery({ queryKey: ['documents'], queryFn: getDocuments })
  const [docA, setDocA] = useState('')
  const [docB, setDocB] = useState('')
  const [result, setResult] = useState(null)

  const handleCompare = async () => {
    if (!docA || !docB) return toast.error('Select two documents')
    try { const r = await compareDocuments(Number(docA), Number(docB)); setResult(r) }
    catch (e) { toast.error(e.response?.data?.detail ?? 'Comparison failed') }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Document comparison</h1>
      <p className="text-sm text-gray-500 mb-5">Compare two documents side-by-side</p>
      <div className="grid grid-cols-2 gap-4 mb-4">
        {[['Document A', docA, setDocA], ['Document B', docB, setDocB]].map(([label, val, set]) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-xs text-gray-400 uppercase mb-2">{label}</div>
            <select value={val} onChange={(e) => set(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
              <option value="">Select document…</option>
              {docs.map((d) => <option key={d.id} value={d.id}>{d.original_name}</option>)}
            </select>
          </div>
        ))}
      </div>
      <button onClick={handleCompare} className="bg-brand text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-brand-dark transition-colors mb-4">Compare</button>
      {result && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-4">
            <div className="text-3xl font-semibold text-warning">{result.similarity}%</div>
            <div><SimilarityBadge label={result.label} /><p className="text-xs text-gray-400 mt-1">Similarity score</p></div>
          </div>
        </div>
      )}
    </div>
  )
}
