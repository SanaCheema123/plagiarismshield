export default function ParaphraseCheck() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Paraphrase check</h1>
      <p className="text-sm text-gray-500 mb-5">Detect reworded or paraphrased content across sources</p>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold mb-3">Input text</h3>
          <textarea rows={8} placeholder="Paste your text here to check for paraphrasing…" className="w-full text-sm border border-gray-200 rounded-lg p-3 bg-gray-50 resize-none focus:outline-none" />
          <button className="mt-3 bg-brand text-white text-sm font-semibold px-6 py-2 rounded-xl hover:bg-brand-dark">Check paraphrasing</button>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold mb-3">Detection results</h3>
          <p className="text-sm text-gray-400">Run a check to see paraphrase detection results here.</p>
        </div>
      </div>
    </div>
  )
}
