import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import MonacoEditor from './MonacoEditor'

export default function CodeEditor({ 
  code, 
  language, 
  onChange, 
  editable = false, 
  title, 
  description,
  views,
  likes,
  showHeader = false,
  customization = {
    fontFamily: 'Fira Code',
    fontSize: 14,
    lineHeight: 1.75,
    theme: 'dark',
    padding: 2,
    showLineNumbers: true,
    editorWidth: 100,
    editorHeight: 600
  }
}) {
  const fontFamily = `'${customization.fontFamily}', 'Consolas', 'Monaco', 'Courier New', monospace`
  const bgColor = customization.theme === 'dark' ? '#1e1e1e' : '#ffffff'
  const textColor = customization.theme === 'dark' ? '#d4d4d4' : '#1e1e1e'
  const headerBg = customization.theme === 'dark' ? '#2d2d2d' : '#f5f5f5'
  const headerText = customization.theme === 'dark' ? '#d4d4d4' : '#1e1e1e'

  // Helper function to get watermark color
  const getWatermarkColor = () => {
    const watermarkColor = customization.watermarkColor || 'green'
    if (watermarkColor === 'black') return 'rgb(0, 0, 0)'
    if (watermarkColor === 'yellow') return 'rgb(234, 179, 8)'
    return 'rgb(34, 197, 94)' // green default
  }

  // Render watermark component
  const renderWatermark = () => {
    if (!customization.watermarkType || customization.watermarkType !== 'text' || !customization.watermarkText || !customization.watermarkText.trim()) {
      return null
    }

    const colorValue = getWatermarkColor()
    return (
      <div 
        className="w-full text-center mt-3 pointer-events-none"
        style={{
          color: colorValue,
          fontSize: '16px',
          fontWeight: 500,
          fontStyle: 'italic',
          letterSpacing: '0.5px',
          fontFamily: "'Fira Code', 'JetBrains Mono', 'Consolas', 'Monaco', 'Courier New', monospace",
          lineHeight: 1.6,
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          whiteSpace: 'nowrap',
          marginTop: '3px'
        }}
      >
        {customization.watermarkText}
      </div>
    )
  }

  if (editable) {
    return (
      <div className="relative" style={{ width: `${customization.editorWidth || 100}%` }}>
        <div className="relative rounded-xl overflow-hidden shadow-2xl border-0" style={{ background: bgColor }}>
          {/* VS Code-like Header */}
          <div 
            className="px-4 py-2 flex items-center justify-between border-b"
            style={{ 
              background: headerBg,
              borderColor: customization.theme === 'dark' ? '#3d3d3d' : '#e5e5e5'
            }}
          >
            <div className="flex items-center space-x-3">
              <div className="flex space-x-2">
                <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
                <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                <div className="w-3 h-3 rounded-full bg-[#28ca42]"></div>
              </div>
              <span className="text-xs font-medium ml-2" style={{ color: headerText }}>
                {language}
              </span>
            </div>
          </div>
          
          {/* Monaco Editor */}
          <MonacoEditor
            code={code}
            language={language}
            onChange={onChange}
            customization={customization}
            height={customization.editorHeight || 600}
          />
          
          {/* Watermark */}
          {renderWatermark()}
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full" id="snippet-container">
      {/* Gradient Header Banner - Carbon/Ray.so style */}
      {(title || showHeader) && (
        <div className="mb-6 rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 p-8">
          {title && (
            <h1 className="text-4xl font-bold text-white mb-3 drop-shadow-lg">
              {title}
            </h1>
          )}
          {description && (
            <p className="text-lg text-white/95 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}

      {/* Background Container with Pattern */}
      <div className="relative rounded-2xl overflow-hidden p-8 bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100" 
           style={{
             backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.05) 1px, transparent 0)',
             backgroundSize: '40px 40px'
           }}>
        {/* Code Editor Container - Carbon/Ray.so style */}
        <div className="relative rounded-xl overflow-hidden shadow-2xl border-0" id="code-editor-wrapper">
        {/* Header Bar */}
        <div className="px-6 py-4 flex items-center justify-between border-b" 
             style={{ 
               background: headerBg,
               borderColor: customization.theme === 'dark' ? '#3d3d3d' : '#e5e5e5'
             }}>
          <div className="flex items-center space-x-3">
            {/* Window Controls (macOS style) */}
            <div className="flex space-x-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
              <div className="w-3 h-3 rounded-full bg-[#28ca42]"></div>
            </div>
            <span className="text-sm font-semibold uppercase tracking-wider ml-2" style={{ color: headerText }}>
              {language}
            </span>
          </div>
          {(views !== undefined || likes !== undefined) && (
            <div className="flex items-center space-x-4 text-gray-400">
              {views !== undefined && (
                <div className="flex items-center space-x-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span className="text-sm font-medium">{views}</span>
                </div>
              )}
              {likes !== undefined && (
                <div className="flex items-center space-x-1.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <span className="text-sm font-medium">{likes}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Code Display */}
        <div style={{ background: bgColor, position: 'relative' }}>
          <SyntaxHighlighter
            language={language}
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              padding: `${customization.padding}rem`,
              fontSize: `${customization.fontSize}px`,
              lineHeight: customization.lineHeight,
              background: bgColor,
              color: textColor,
              fontFamily: fontFamily
            }}
            showLineNumbers={customization.showLineNumbers}
            wrapLines
            lineNumberStyle={{
              minWidth: '3em',
              paddingRight: '1.5em',
              color: customization.theme === 'dark' ? '#6e7681' : '#9ca3af',
              userSelect: 'none'
            }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
        </div>
        
        {/* Watermark - positioned below editor on background */}
        {renderWatermark()}
      </div>
    </div>
  )
}

