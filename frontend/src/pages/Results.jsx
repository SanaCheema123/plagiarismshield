// Results.jsx
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import SimilarityBadge from '../components/common/SimilarityBadge'
import { getResult, listResults } from '../services/plagiarismService'

export default function Results() {
  const { id } = useParams()
  const [tab, setTab] = useState('highlights')
  const { data: result } = useQuery({ queryKey: ['result', id], queryFn: () => (id ? getResult(id) : listResults().then(r => r[0])), enabled: true })

  if (!result) return <div className="text-sm text-gray-400 mt-10 text-center">No scan results yet. Run a scan first.</div>

  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Results</h1>
      <p className="text-sm text-gray-500 mb-4">Detailed similarity and plagiarism analysis</p>
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-6 mb-4">
        <div className="text-center pr-6 border-r border-gray-100">
          <div className="text-3xl font-semibold text-warning">{(result.overall_similarity * 100).toFixed(1)}%</div>
          <div className="text-xs text-gray-400 uppercase tracking-wide mt-1">Overall similarity</div>
          <SimilarityBadge label={result.similarity_label} />
        </div>
        <div className="text-sm space-y-1">
          <div>Document: <strong>{result.document?.original_name}</strong></div>
          <div>Scanned: <strong>{new Date(result.scanned_at).toLocaleDateString()}</strong></div>
          <div>Matched sources: <strong>{result.matched_sources?.length}</strong></div>
        </div>
      </div>
      <div className="flex gap-0 border-b border-gray-200 mb-4">
        {['highlights','sources','stats'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm border-b-2 transition-colors capitalize ${tab === t ? 'border-brand text-brand font-medium' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{t}</button>
        ))}
      </div>
      {tab === 'highlights' && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-sm leading-8">
          {result.highlighted_segments?.map((seg, i) => (
            <span key={i} className={`mr-1 rounded px-1 ${seg.color === 'red' ? 'bg-red-100 text-red-700' : seg.color === 'amber' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>{seg.text}</span>
          ))}
          {!result.highlighted_segments?.length && <p className="text-gray-400">No highlighted segments available.</p>}
        </div>
      )}
      {tab === 'sources' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500"><tr><th className="text-left px-4 py-3">#</th><th className="text-left px-4 py-3">Source</th><th className="text-left px-4 py-3">Similarity</th><th className="text-left px-4 py-3">Type</th></tr></thead>
            <tbody>{result.matched_sources?.map((s, i) => (
              <tr key={i} className="border-t border-gray-100">
                <td className="px-4 py-3 text-gray-400">{i+1}</td>
                <td className="px-4 py-3 text-blue-600 hover:underline cursor-pointer">{s.url}</td>
                <td className="px-4 py-3 font-medium">{s.similarity}%</td>
                <td className="px-4 py-3"><SimilarityBadge label={s.match_type === 'exact' ? 'High' : s.match_type === 'paraphrase' ? 'Medium' : 'Low'} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {tab === 'stats' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(result.statistics ?? {}).map(([k, v]) => (
            <div key={k} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{k.replace(/_/g, ' ')}</div>
              <div className="text-xl font-semibold">{typeof v === 'number' ? v.toLocaleString() : v}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
