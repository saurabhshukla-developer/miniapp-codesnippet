import { useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { useAICompletionProvider } from './AICompletionProvider'

export default function MonacoEditor({ 
  code, 
  language, 
  onChange, 
  customization = {},
  height = 600,
  enableAISuggestions = true
}) {
  const editorRef = useRef(null)
  const [editorReady, setEditorReady] = useState(false)

  const handleEditorChange = (value) => {
    onChange(value || '')
  }

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor
    setEditorReady(true)
  }

  // Enable AI completion provider when editor is ready
  useAICompletionProvider(editorReady ? editorRef.current : null, language, enableAISuggestions)

  return (
    <Editor
      height={height}
      language={language}
      value={code}
      onChange={handleEditorChange}
      onMount={handleEditorDidMount}
      theme={customization.theme === 'dark' ? 'vs-dark' : 'light'}
      options={{
        fontSize: customization.fontSize || 14,
        fontFamily: customization.fontFamily || 'Fira Code',
        lineHeight: customization.lineHeight || 1.75,
        lineNumbers: customization.showLineNumbers !== false ? 'on' : 'off',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: customization.padding ? customization.padding * 16 : 32 },
        wordWrap: 'on',
        formatOnPaste: true,
        formatOnType: true,
        tabSize: 2,
        insertSpaces: true,
        renderWhitespace: 'selection',
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        smoothScrolling: true,
        suggestOnTriggerCharacters: true,
        quickSuggestions: {
          other: true,
          comments: true,
          strings: true
        },
        acceptSuggestionOnCommitCharacter: true,
        acceptSuggestionOnEnter: 'on',
        snippetSuggestions: 'top',
        tabCompletion: 'on',
        wordBasedSuggestions: 'allDocuments',
        suggestSelection: 'first',
        parameterHints: { enabled: true },
        hover: { enabled: true },
        contextmenu: true,
        mouseWheelZoom: true,
        multiCursorModifier: 'ctrlCmd',
        bracketPairColorization: { enabled: true },
        guides: {
          bracketPairs: true,
          indentation: true
        },
        // Enhanced AI suggestions
        quickSuggestionsDelay: 100,
        suggest: {
          showKeywords: true,
          showSnippets: true,
          showClasses: true,
          showFunctions: true,
          showVariables: true,
          showModules: true,
          showProperties: true,
          showEvents: true,
          showOperators: true,
          showUnits: true,
          showValues: true,
          showColors: true,
          showFiles: true,
          showReferences: true,
          showFolders: true,
          showTypeParameters: true,
          showIssues: true,
          showUsers: true
        }
      }}
    />
  )
}

