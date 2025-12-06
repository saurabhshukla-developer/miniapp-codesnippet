import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-4">
          Share Your Code
          <span className="block text-primary-600">Beautifully</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Create stunning code snippets, share them with the community, and download as beautiful PNG images perfect for LinkedIn and social media.
        </p>
        
        <div className="flex justify-center space-x-4">
          {user ? (
            <Link
              to="/create"
              className="btn-primary text-lg px-8 py-3"
            >
              Create Your First Snippet
            </Link>
          ) : (
            <>
              <Link
                to="/signup"
                className="btn-primary text-lg px-8 py-3"
              >
                Get Started
              </Link>
              <Link
                to="/community"
                className="btn-secondary text-lg px-8 py-3"
              >
                Browse Community
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="card text-center">
          <div className="text-4xl mb-4">✨</div>
          <h3 className="text-xl font-semibold mb-2">Beautiful UI</h3>
          <p className="text-gray-600">
            Create code snippets with beautiful syntax highlighting and modern design
          </p>
        </div>
        
        <div className="card text-center">
          <div className="text-4xl mb-4">📥</div>
          <h3 className="text-xl font-semibold mb-2">Download as PNG</h3>
          <p className="text-gray-600">
            Download your snippets as high-quality PNG images perfect for sharing
          </p>
        </div>
        
        <div className="card text-center">
          <div className="text-4xl mb-4">🌐</div>
          <h3 className="text-xl font-semibold mb-2">Share with Community</h3>
          <p className="text-gray-600">
            Share your code snippets with developers around the world
          </p>
        </div>
      </div>
    </div>
  )
}

