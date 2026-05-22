// Documents.jsx
import { useQuery } from '@tanstack/react-query'
import { Files, Trash2 } from 'lucide-react'
import SimilarityBadge from '../components/common/SimilarityBadge'
import { getDocuments } from '../services/plagiarismService'

export function Documents() {
  const { data = [] } = useQuery({ queryKey: ['documents'], queryFn: getDocuments })
  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Documents</h1>
      <p className="text-sm text-gray-500 mb-5">All uploaded and scanned documents</p>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 font-medium">
            <tr><th className="text-left px-4 py-3">Name</th><th className="text-left px-4 py-3">Type</th><th className="text-left px-4 py-3">Size</th><th className="text-left px-4 py-3">Words</th><th className="text-left px-4 py-3">Uploaded</th><th className="px-4 py-3"></th></tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800"><Files size={14} className="inline mr-1.5 text-brand" />{d.original_name}</td>
                <td className="px-4 py-3 uppercase text-xs">{d.file_type}</td>
                <td className="px-4 py-3 text-gray-500">{(d.file_size / 1024).toFixed(0)} KB</td>
                <td className="px-4 py-3 text-gray-500">{d.word_count?.toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-400">{new Date(d.uploaded_at).toLocaleDateString()}</td>
                <td className="px-4 py-3"><button className="text-gray-300 hover:text-red-400 transition-colors"><Trash2 size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
export default Documents
