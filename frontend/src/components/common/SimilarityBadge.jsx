const CLASSES = {
  High:   'bg-red-50 text-red-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low:    'bg-green-50 text-green-700',
  Unique: 'bg-blue-50 text-blue-700',
}

export default function SimilarityBadge({ label }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${CLASSES[label] ?? 'bg-gray-100 text-gray-600'}`}>
      {label}
    </span>
  )
}
