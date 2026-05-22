const STAGES = [
  {
    num: 1, title: 'Input & document ingestion',
    desc: 'Accept PDF, DOCX, TXT, RTF files via drag-and-drop or API. Validate format, size, and encoding. Store raw files in object storage.',
    tags: ['PDF parser', 'DOCX reader', 'File validation', 'S3 / File storage'],
    color: 'bg-blue-50 text-brand'
  },
  {
    num: 2, title: 'Text extraction & OCR',
    desc: 'Extract raw text from each file type. Apply OCR for scanned PDFs using Tesseract. Remove headers, footers, page numbers, and embedded images.',
    tags: ['pdfplumber', 'python-docx', 'Tesseract OCR', 'Layout analysis'],
    color: 'bg-purple-50 text-purple-700'
  },
  {
    num: 3, title: 'Text preprocessing',
    desc: 'Lowercase normalization, stopword removal, punctuation stripping, tokenization, stemming and lemmatization using spaCy and NLTK.',
    tags: ['NLTK', 'spaCy', 'Tokenization', 'Lemmatization'],
    color: 'bg-amber-50 text-amber-700'
  },
  {
    num: 4, title: 'Feature representation',
    desc: 'Generate TF-IDF sparse vectors for lexical similarity. Compute dense sentence embeddings via BERT/Word2Vec for semantic matching.',
    tags: ['TF-IDF', 'Word2Vec', 'BERT embeddings', 'Sentence Transformers'],
    color: 'bg-green-50 text-success'
  },
  {
    num: 5, title: 'Similarity calculation',
    desc: 'Compute cosine similarity on TF-IDF vectors. Use sentence-level semantic similarity via transformer models. Apply Jaccard and edit-distance for partial matches.',
    tags: ['Cosine similarity', 'Semantic similarity', 'Jaccard index', 'scikit-learn'],
    color: 'bg-orange-50 text-orange-700'
  },
  {
    num: 6, title: 'Plagiarism detection',
    desc: 'Match against internet database, academic journal corpus, and internal document library. Detect exact copies, paraphrases, and partial matches.',
    tags: ['Web crawl index', 'CrossRef API', 'Elasticsearch', 'Redis cache'],
    color: 'bg-red-50 text-danger'
  },
  {
    num: 7, title: 'AI content detection',
    desc: 'Run text through AI writing classifier. Provide sentence-level probability scores for human vs AI authorship using perplexity and burstiness analysis.',
    tags: ['Transformers', 'Classifier model', 'Perplexity scoring', 'Burstiness analysis'],
    color: 'bg-pink-50 text-pink-700'
  },
  {
    num: 8, title: 'Result generation & reporting',
    desc: 'Aggregate all scores, rank matched sources, generate highlighted document view. Produce downloadable PDF/JSON reports and interactive dashboard.',
    tags: ['React dashboard', 'Plotly charts', 'ReportLab PDF', 'REST API'],
    color: 'bg-teal-50 text-teal-700'
  },
]

export default function Pipeline() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">Full pipeline</h1>
      <p className="text-sm text-gray-500 mb-6">End-to-end document similarity & plagiarism detection architecture</p>
      <div className="space-y-3">
        {STAGES.map((stage, i) => (
          <div key={stage.num}>
            <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 hover:border-gray-300 transition-colors">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5 ${stage.color}`}>
                {stage.num}
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-gray-900 mb-1">{stage.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed mb-2">{stage.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {stage.tags.map(t => (
                    <span key={t} className="bg-gray-100 border border-gray-200 text-gray-500 text-xs px-2 py-0.5 rounded-md">{t}</span>
                  ))}
                </div>
              </div>
            </div>
            {i < STAGES.length - 1 && (
              <div className="flex justify-center my-1">
                <div className="w-0.5 h-4 bg-gray-200 rounded" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tech stack */}
      <div className="mt-8 bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Technology stack</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Backend', items: ['Python 3.11', 'FastAPI', 'Uvicorn', 'Alembic'] },
            { label: 'NLP / ML', items: ['spaCy', 'NLTK', 'scikit-learn', 'sentence-transformers'] },
            { label: 'Storage', items: ['PostgreSQL', 'Redis', 'File storage', 'Elasticsearch'] },
            { label: 'Frontend', items: ['React 18', 'Vite', 'Tailwind CSS', 'Recharts'] },
          ].map(col => (
            <div key={col.label}>
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{col.label}</div>
              <ul className="space-y-1">
                {col.items.map(item => (
                  <li key={item} className="text-sm text-gray-600 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand flex-shrink-0" />{item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
