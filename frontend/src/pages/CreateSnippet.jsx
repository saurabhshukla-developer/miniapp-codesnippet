import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import CodeEditor from '../components/CodeEditor'

const languages = [
  'javascript', 'python', 'java', 'cpp', 'c', 'csharp', 'php', 'ruby',
  'go', 'rust', 'swift', 'kotlin', 'typescript', 'html', 'css', 'sql',
  'json', 'xml', 'yaml', 'markdown', 'bash', 'shell'
]

const fonts = [
  { value: 'Fira Code', label: 'Fira Code' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono' },
  { value: 'Source Code Pro', label: 'Source Code Pro' },
  { value: 'Consolas', label: 'Consolas' },
  { value: 'Monaco', label: 'Monaco' },
  { value: 'Courier New', label: 'Courier New' }
]

const themes = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
]

const backgroundGradients = [
  { value: 'gray', label: 'Gray', class: 'from-gray-100 via-gray-50 to-gray-100' },
  { value: 'blue', label: 'Blue', class: 'from-blue-50 via-indigo-50 to-purple-50' },
  { value: 'green', label: 'Green', class: 'from-green-50 via-emerald-50 to-teal-50' },
  { value: 'purple', label: 'Purple', class: 'from-purple-50 via-pink-50 to-rose-50' },
  { value: 'orange', label: 'Orange', class: 'from-orange-50 via-amber-50 to-yellow-50' }
]

export default function CreateSnippet() {
  const [formData, setFormData] = useState({
    title: '',
    code: `function hello() {\n  console.log('Hello, World!');\n}`,
    language: 'javascript',
    description: '',
    isPublic: true
  })
  const [customization, setCustomization] = useState({
    fontFamily: 'Fira Code',
    fontSize: 14,
    lineHeight: 1.75,
    theme: 'dark',
    backgroundGradient: 'gray',
    padding: 2,
    showLineNumbers: true,
    editorWidth: 100,
    editorHeight: 600,
    watermarkType: 'text', // 'text' or 'logo'
    watermarkText: '',
    watermarkLogo: null,
    watermarkColor: 'green' // 'green', 'yellow', or 'black'
  })
  const [showAISuggestions, setShowAISuggestions] = useState(false)
  const [aiSuggestion, setAISuggestion] = useState('')
  const [aiLoading, setAILoading] = useState(false)
  const [showCustomization, setShowCustomization] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleCodeChange = (code) => {
    setFormData({
      ...formData,
      code
    })
  }

  const handleCustomizationChange = (key, value) => {
    setCustomization({
      ...customization,
      [key]: value
    })
  }

  const handleAISuggestion = async () => {
    if (!aiSuggestion.trim()) return

    setAILoading(true)
    try {
      const response = await axios.post('/api/ai/suggest', {
        code: formData.code || '', // Can be empty - AI will generate from prompt only
        language: formData.language,
        prompt: aiSuggestion
      })

      if (response.data.suggestedCode) {
        setFormData({
          ...formData,
          code: response.data.suggestedCode
        })
        toast.success('AI code generated successfully!')
        setAISuggestion('')
      } else {
        toast.error('No code was generated. Please try again with a different prompt.')
      }
    } catch (error) {
      console.error('AI suggestion error:', error)
      toast.error(error.response?.data?.message || 'Failed to get AI suggestion. Please check your API key.')
    } finally {
      setAILoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.code.trim()) {
      toast.error('Title and code are required')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post('/api/snippets', {
        ...formData,
        customization: customization // Save customization with snippet
      })
      toast.success('Snippet created successfully!')
      navigate(`/snippet/${response.data._id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create snippet')
    } finally {
      setLoading(false)
    }
  }

  const selectedBgGradient = backgroundGradients.find(bg => bg.value === customization.backgroundGradient)?.class || 'from-gray-100 via-gray-50 to-gray-100'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Create Snippet</h1>
        <button
          type="button"
          onClick={() => setShowCustomization(!showCustomization)}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          <span>Customize</span>
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column - Form Fields */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-lg shadow-sm p-4 space-y-4">
              <div>
                <label htmlFor="title" className="block text-xs font-medium text-gray-700 mb-1.5">
                  Title *
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="My Awesome Snippet"
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="language" className="block text-xs font-medium text-gray-700 mb-1.5">
                    Language *
                  </label>
                  <select
                    id="language"
                    name="language"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    value={formData.language}
                    onChange={handleChange}
                  >
                    {languages.map(lang => (
                      <option key={lang} value={lang}>
                        {lang.charAt(0).toUpperCase() + lang.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="theme" className="block text-xs font-medium text-gray-700 mb-1.5">
                    Theme
                  </label>
                  <select
                    id="theme"
                    value={customization.theme}
                    onChange={(e) => handleCustomizationChange('theme', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {themes.map(theme => (
                      <option key={theme.value} value={theme.value}>
                        {theme.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-xs font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="2"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  placeholder="Brief description..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="flex items-center pt-2">
                <input
                  id="isPublic"
                  name="isPublic"
                  type="checkbox"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  checked={formData.isPublic}
                  onChange={handleChange}
                />
                <label htmlFor="isPublic" className="ml-2 block text-xs text-gray-700">
                  Make public
                </label>
              </div>
            </div>

            {/* Customization Panel */}
            {showCustomization && (
              <div className="bg-white rounded-lg shadow-sm p-4 space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Appearance</h3>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Font Family
                  </label>
                  <select
                    value={customization.fontFamily}
                    onChange={(e) => handleCustomizationChange('fontFamily', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {fonts.map(font => (
                      <option key={font.value} value={font.value}>
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Font Size: {customization.fontSize}px
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="20"
                    value={customization.fontSize}
                    onChange={(e) => handleCustomizationChange('fontSize', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Line Height: {customization.lineHeight}
                  </label>
                  <input
                    type="range"
                    min="1.2"
                    max="2.5"
                    step="0.05"
                    value={customization.lineHeight}
                    onChange={(e) => handleCustomizationChange('lineHeight', parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Background
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {backgroundGradients.map(bg => (
                      <button
                        key={bg.value}
                        type="button"
                        onClick={() => handleCustomizationChange('backgroundGradient', bg.value)}
                        className={`h-8 rounded-md border-2 transition-all ${
                          customization.backgroundGradient === bg.value
                            ? 'border-primary-600 ring-2 ring-primary-200'
                            : 'border-gray-200 hover:border-gray-300'
                        } bg-gradient-to-br ${bg.class}`}
                        title={bg.label}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Padding: {customization.padding}rem
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    step="0.5"
                    value={customization.padding}
                    onChange={(e) => handleCustomizationChange('padding', parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Width: {customization.editorWidth}%
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    step="5"
                    value={customization.editorWidth}
                    onChange={(e) => handleCustomizationChange('editorWidth', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Height: {customization.editorHeight}px
                  </label>
                  <input
                    type="range"
                    min="300"
                    max="1000"
                    step="50"
                    value={customization.editorHeight}
                    onChange={(e) => handleCustomizationChange('editorHeight', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="flex items-center pt-2">
                  <input
                    id="showLineNumbers"
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    checked={customization.showLineNumbers}
                    onChange={(e) => handleCustomizationChange('showLineNumbers', e.target.checked)}
                  />
                  <label htmlFor="showLineNumbers" className="ml-2 block text-xs text-gray-700">
                    Show line numbers
                  </label>
                </div>
              </div>
            )}

            {/* Watermark/Logo Panel */}
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Watermark/Logo</h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Type
                  </label>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => handleCustomizationChange('watermarkType', 'text')}
                      className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                        customization.watermarkType === 'text'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Text
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCustomizationChange('watermarkType', 'logo')}
                      className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                        customization.watermarkType === 'logo'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Logo
                    </button>
                  </div>
                </div>

                {customization.watermarkType === 'text' ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Watermark Text
                      </label>
                      <input
                        type="text"
                        value={customization.watermarkText || ''}
                        onChange={(e) => handleCustomizationChange('watermarkText', e.target.value)}
                        placeholder="e.g., @yourname or yourwebsite.com"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Color
                      </label>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={() => handleCustomizationChange('watermarkColor', 'green')}
                          className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                            customization.watermarkColor === 'green'
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          Green
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCustomizationChange('watermarkColor', 'yellow')}
                          className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                            customization.watermarkColor === 'yellow'
                              ? 'bg-yellow-500 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          Yellow
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCustomizationChange('watermarkColor', 'black')}
                          className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                            customization.watermarkColor === 'black'
                              ? 'bg-gray-900 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          Black
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      Upload Logo
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = (event) => {
                            handleCustomizationChange('watermarkLogo', event.target.result)
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    {customization.watermarkLogo && (
                      <div className="mt-2">
                        <img 
                          src={customization.watermarkLogo} 
                          alt="Logo preview" 
                          className="h-12 w-auto object-contain"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* AI Suggestions Panel */}
            <div className="bg-white rounded-lg shadow-sm p-4">
              <button
                type="button"
                onClick={() => setShowAISuggestions(!showAISuggestions)}
                className="w-full flex items-center justify-between text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
              >
                <span className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span>AI Suggestions</span>
                </span>
                <svg className={`w-4 h-4 transition-transform ${showAISuggestions ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showAISuggestions && (
                <div className="mt-4 space-y-3">
                  <textarea
                    placeholder="Describe what code you want (e.g., 'Create a function to sort an array', 'Add error handling', 'Rewrite this code to use async/await')..."
                    value={aiSuggestion}
                    onChange={(e) => setAISuggestion(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    rows="3"
                  />
                  <p className="text-xs text-gray-500">
                    {formData.code.trim() 
                      ? 'AI will modify your existing code based on your prompt'
                      : 'AI will generate new code from scratch based on your prompt'}
                  </p>
                  <button
                    type="button"
                    onClick={handleAISuggestion}
                    disabled={aiLoading || !aiSuggestion.trim()}
                    className="w-full px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
                  >
                    {aiLoading ? (
                      <>
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Thinking...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span>Get AI Suggestion</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Code Editor */}
          <div className="lg:col-span-2">
            <div className={`relative rounded-xl overflow-hidden p-6 bg-gradient-to-br ${selectedBgGradient} shadow-lg`}
                 style={{
                   backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.05) 1px, transparent 0)',
                   backgroundSize: '40px 40px'
                 }}>
              <CodeEditor
                code={formData.code}
                language={formData.language}
                onChange={handleCodeChange}
                editable={true}
                customization={customization}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={async () => {
              // Test download with current customization
              const testSnippet = {
                ...formData,
                author: { name: 'Preview', email: 'preview@test.com' },
                views: 0,
                likes: 0
              }
              try {
                const { downloadSnippetAsPNG } = await import('../utils/downloadPNG')
                await downloadSnippetAsPNG(testSnippet, customization)
                toast.success('Preview downloaded!')
              } catch (error) {
                toast.error('Failed to download preview')
                console.error('Download error:', error)
              }
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Preview Download
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
          >
            {loading ? 'Creating...' : 'Create Snippet'}
          </button>
        </div>
      </form>
    </div>
  )
}

