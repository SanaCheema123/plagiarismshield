import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { Upload, CheckCircle, Loader2, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { uploadScan, getScanStatus } from '../services/plagiarismService'

const STEPS = [
  { key: 'extracting',    label: 'Text extraction',       desc: 'Extracting text from document' },
  { key: 'preprocessing', label: 'Text preprocessing',    desc: 'Tokenizing, removing stopwords' },
  { key: 'vectorizing',   label: 'Feature representation',desc: 'TF-IDF vectorization & embeddings' },
  { key: 'comparing',     label: 'Similarity calculation', desc: 'Cosine & semantic scoring' },
  { key: 'detecting',     label: 'AI content detection',  desc: 'Analysing authorship signals' },
  { key: 'completed',     label: 'Report generation',     desc: 'Building final report' },
]
const ORDER = STEPS.map((s) => s.key)

export default function NewScan() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [currentStatus, setCurrentStatus] = useState(null)
  const [options, setOptions] = useState({ checkInternet: true, checkAcademic: true, checkAI: true, highThreshold: 70, medThreshold: 30 })

  const onDrop = useCallback((accepted) => { if (accepted[0]) setFile(accepted[0]) }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': [], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [], 'text/plain': [] }, maxFiles: 1
  })

  const handleScan = async () => {
    if (!file) return toast.error('Please upload a file first')
    setScanning(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('check_internet', options.checkInternet)
    fd.append('check_academic', options.checkAcademic)
    fd.append('check_ai', options.checkAI)
    fd.append('high_threshold', options.highThreshold / 100)
    fd.append('medium_threshold', options.medThreshold / 100)

    try {
      const { scan_id } = await uploadScan(fd)
      // Poll for status
      const poll = setInterval(async () => {
        try {
          const status = await getScanStatus(scan_id)
          setCurrentStatus(status.status)
          if (status.status === 'completed') {
            clearInterval(poll)
            toast.success('Scan complete!')
            navigate(`/results/${scan_id}`)
          } else if (status.status === 'failed') {
            clearInterval(poll)
            toast.error('Scan failed. Please try again.')
            setScanning(false)
          }
        } catch { clearInterval(poll); setScanning(false) }
      }, 1500)
    } catch (e) {
      toast.error(e.response?.data?.detail ?? 'Upload failed')
      setScanning(false)
    }
  }

  const stepIndex = currentStatus ? ORDER.indexOf(currentStatus) : -1

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-1">New Scan</h1>
      <p className="text-sm text-gray-500 mb-5">Upload a document to check for plagiarism and AI content</p>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors mb-4 ${isDragActive ? 'border-brand bg-blue-50' : 'border-gray-300 hover:border-brand hover:bg-gray-50'}`}
      >
        <input {...getInputProps()} />
        <Upload size={36} className="mx-auto mb-3 text-gray-300" />
        {file
          ? <div className="flex items-center justify-center gap-2 text-sm font-medium text-gray-700"><FileText size={16} className="text-brand" />{file.name} <span className="text-gray-400">({(file.size/1024/1024).toFixed(2)} MB)</span></div>
          : <>
              <p className="text-sm font-medium text-gray-700 mb-1">Drag & drop your file here, or click to browse</p>
              <p className="text-xs text-gray-400">Supports PDF, DOCX, TXT, RTF — Max 50MB</p>
            </>
        }
        <div className="flex justify-center gap-2 mt-3">
          {['PDF','DOCX','TXT','RTF'].map((t) => (
            <span key={t} className="bg-gray-100 border border-gray-200 text-gray-500 text-xs font-medium px-2.5 py-1 rounded-md">{t}</span>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold mb-3">Scan sources</h3>
          {[
            { key: 'checkInternet',  label: 'Internet database' },
            { key: 'checkAcademic',  label: 'Academic journals' },
            { key: 'checkAI',        label: 'AI writing detection' },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-sm text-gray-600 mb-2 cursor-pointer">
              <input type="checkbox" checked={options[key]} onChange={(e) => setOptions(o => ({ ...o, [key]: e.target.checked }))} className="accent-brand" />
              {label}
            </label>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold mb-3">Similarity thresholds</h3>
          <label className="text-xs text-gray-500 block mb-1">High similarity: <strong>{options.highThreshold}%</strong></label>
          <input type="range" min="50" max="100" value={options.highThreshold} onChange={(e) => setOptions(o => ({ ...o, highThreshold: +e.target.value }))} className="w-full mb-3 accent-brand" />
          <label className="text-xs text-gray-500 block mb-1">Medium similarity: <strong>{options.medThreshold}%</strong></label>
          <input type="range" min="10" max="70"  value={options.medThreshold}  onChange={(e) => setOptions(o => ({ ...o, medThreshold: +e.target.value }))} className="w-full accent-brand" />
        </div>
      </div>

      <button
        onClick={handleScan}
        disabled={scanning || !file}
        className="flex items-center gap-2 bg-brand hover:bg-brand-dark disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors"
      >
        {scanning ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {scanning ? 'Scanning…' : 'Start Scan'}
      </button>

      {/* Progress */}
      {scanning && (
        <div className="mt-5 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold mb-4">Scan progress</h3>
          {STEPS.map((step, i) => {
            const done = i < stepIndex
            const active = i === stepIndex
            return (
              <div key={step.key} className="flex items-start gap-3 py-2.5 border-b border-gray-50 last:border-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${done ? 'bg-green-100' : active ? 'bg-blue-100' : 'bg-gray-100'}`}>
                  {done ? <CheckCircle size={16} className="text-success" /> : active ? <Loader2 size={14} className="text-brand animate-spin" /> : <span className="text-xs text-gray-400">{i + 1}</span>}
                </div>
                <div className="flex-1">
                  <div className={`text-sm font-medium ${active ? 'text-brand' : done ? 'text-gray-700' : 'text-gray-400'}`}>{i + 1}. {step.label}</div>
                  <div className="text-xs text-gray-400">{step.desc}</div>
                  {active && <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-brand rounded-full animate-pulse w-2/3" /></div>}
                  {done && <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-success rounded-full w-full" /></div>}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
