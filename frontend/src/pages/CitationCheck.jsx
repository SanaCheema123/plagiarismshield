export default function CitationCheck() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Citation check</h1>
      <p className="text-sm text-gray-500 mb-5">Verify citations and bibliographic references</p>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500"><tr><th className="text-left px-4 py-3">#</th><th className="text-left px-4 py-3">Citation</th><th className="text-left px-4 py-3">Status</th><th className="text-left px-4 py-3">Source</th></tr></thead>
          <tbody>
            {[
              { ref: 'Smith et al. (2022). AI in Healthcare. JAMA.', status: 'Valid', src: '✓ Found in PubMed' },
              { ref: 'Johnson, M. (2023). Deep learning advances.', status: 'Invalid', src: '✗ Not found' },
              { ref: 'Chen et al. (2020). Neural networks survey.', status: 'Valid', src: '✓ Found in IEEE' },
            ].map((c, i) => (
              <tr key={i} className="border-t border-gray-100">
                <td className="px-4 py-3 text-gray-400">{i+1}</td>
                <td className="px-4 py-3 text-gray-700">{c.ref}</td>
                <td className="px-4 py-3"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${c.status === 'Valid' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{c.status}</span></td>
                <td className="px-4 py-3 text-gray-500 text-xs">{c.src}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
