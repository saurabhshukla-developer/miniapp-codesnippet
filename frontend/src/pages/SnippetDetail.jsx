import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import CodeEditor from '../components/CodeEditor'
import { useAuth } from '../context/AuthContext'
import { downloadSnippetAsPNG } from '../utils/downloadPNG'

export default function SnippetDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [snippet, setSnippet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    fetchSnippet()
  }, [id])

  const fetchSnippet = async () => {
    try {
      const response = await axios.get(`/api/snippets/${id}`)
      setSnippet(response.data)
      console.log('Snippet loaded with customization:', response.data.customization)
      if (user && response.data.likedBy) {
        setLiked(response.data.likedBy.some(userId => userId === user.id))
      }
    } catch (error) {
      toast.error('Failed to load snippet')
      navigate('/community')
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    if (!user) {
      toast.error('Please login to like snippets')
      return
    }

    try {
      const response = await axios.post(`/api/snippets/${id}/like`)
      setSnippet(prev => ({
        ...prev,
        likes: response.data.likes
      }))
      setLiked(response.data.isLiked)
    } catch (error) {
      toast.error('Failed to like snippet')
    }
  }

  const handleDownload = async () => {
    if (!snippet) return
    
    setDownloading(true)
    try {
      await downloadSnippetAsPNG(snippet, snippet.customization || {})
      toast.success('Snippet downloaded successfully!')
    } catch (error) {
      toast.error('Failed to download snippet')
      console.error('Download error:', error)
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!snippet) {
    return null
  }

  const isAuthor = user && snippet.author._id === user.id

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="text-gray-600 hover:text-gray-900 mb-6 flex items-center space-x-2 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>Back</span>
      </button>

      {/* Carbon/Ray.so Style Code Display */}
      <div className="mb-8">
        <CodeEditor
          code={snippet.code}
          language={snippet.language}
          editable={false}
          title={snippet.title}
          description={snippet.description}
          views={snippet.views}
          likes={snippet.likes}
          showHeader={true}
        />
      </div>

      {/* Author and Actions */}
      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
        <div className="flex items-center space-x-6 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <span className="font-medium">Created by</span>
            <span className="text-gray-900 font-semibold">
              {snippet.author.name || snippet.author.email}
            </span>
          </div>
          <span className="text-gray-400">•</span>
          <span>{new Date(snippet.createdAt).toLocaleDateString()}</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg transition-all duration-200 font-medium ${
              liked
                ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <svg className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span>{snippet.likes}</span>
          </button>
          
          {isAuthor && (
            <Link
              to={`/edit/${id}`}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
            >
              Edit
            </Link>
          )}
          
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {downloading ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Downloading...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Download PNG</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

