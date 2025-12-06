import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import CodeEditor from '../components/CodeEditor'

export default function Community() {
  const [snippets, setSnippets] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchSnippets()
  }, [page])

  const fetchSnippets = async () => {
    try {
      const response = await axios.get(`/api/snippets?page=${page}&limit=12`)
      setSnippets(response.data.snippets)
      setTotalPages(response.data.totalPages)
    } catch (error) {
      toast.error('Failed to load snippets')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Community Snippets</h1>
        <p className="text-gray-600">Discover amazing code snippets from developers around the world</p>
      </div>

      {snippets.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No snippets found. Be the first to share!</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {snippets.map((snippet) => (
              <Link
                key={snippet._id}
                to={`/snippet/${snippet._id}`}
                className="card hover:scale-105 transition-transform duration-200"
              >
                <div className="mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                    {snippet.title}
                  </h3>
                  {snippet.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {snippet.description}
                    </p>
                  )}
                </div>

                <div className="mb-4 rounded-xl overflow-hidden shadow-lg border-0">
                  <div className="bg-[#2d2d2d] px-4 py-2.5 flex items-center justify-between border-b border-[#3d3d3d]">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1.5">
                        <div className="w-2 h-2 rounded-full bg-[#ff5f57]"></div>
                        <div className="w-2 h-2 rounded-full bg-[#ffbd2e]"></div>
                        <div className="w-2 h-2 rounded-full bg-[#28ca42]"></div>
                      </div>
                      <span className="text-xs text-gray-300 font-semibold uppercase tracking-wider ml-1">
                        {snippet.language}
                      </span>
                    </div>
                  </div>
                  <div className="bg-[#1e1e1e] p-4 max-h-48 overflow-hidden">
                    <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap break-words leading-relaxed" style={{ fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace" }}>
                      <code>{snippet.code.substring(0, 200)}{snippet.code.length > 200 ? '...' : ''}</code>
                    </pre>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t">
                  <span>{snippet.author.name || snippet.author.email}</span>
                  <div className="flex items-center space-x-3">
                    <span>👁️ {snippet.views}</span>
                    <span>❤️ {snippet.likes}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

