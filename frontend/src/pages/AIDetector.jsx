import { useState } from 'react'
import { detectAI } from '../services/plagiarismService'
import toast from 'react-hot-toast'

export default function AIDetector() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handle = async () => {
    if (!text.trim()) return toast.error('Enter some text')
    setLoading(true)
    try { setResult(await detectAI(text)) }
    catch { toast.error('Detection failed') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">AI writing detector</h1>
      <p className="text-sm text-gray-500 mb-5">Identify AI-generated content at sentence level</p>
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder="Paste your text here…" className="w-full text-sm border border-gray-200 rounded-lg p-3 bg-gray-50 resize-none focus:outline-none focus:ring-2 focus:ring-blue-100" />
        <button onClick={handle} disabled={loading} className="mt-3 bg-brand text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-brand-dark disabled:opacity-50 transition-colors">
          {loading ? 'Analysing…' : 'Detect AI content'}
        </button>
      </div>
      {result && (
        <div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex gap-8">
            <div><div className="text-3xl font-semibold text-danger">{result.ai_pct}%</div><div className="text-xs text-gray-400">AI generated</div></div>
            <div><div className="text-3xl font-semibold text-success">{result.human_pct}%</div><div className="text-xs text-gray-400">Human written</div></div>
          </div>
          <ul className="space-y-2">
            {result.sentences?.map((s, i) => (
              <li key={i} className={`p-3 rounded-xl text-sm leading-relaxed flex gap-3 ${s.label === 'ai' ? 'bg-red-50' : s.label === 'mixed' ? 'bg-amber-50' : 'bg-green-50'}`}>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded flex-shrink-0 h-fit mt-0.5 ${s.label === 'ai' ? 'bg-red-200 text-red-700' : s.label === 'mixed' ? 'bg-amber-200 text-amber-700' : 'bg-green-200 text-green-700'}`}>{Math.round(s.ai_probability * 100)}%</span>
                {s.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
