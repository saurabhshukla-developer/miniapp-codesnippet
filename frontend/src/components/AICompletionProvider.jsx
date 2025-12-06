import { useEffect, useRef } from 'react'
import * as monaco from 'monaco-editor'

export const useAICompletionProvider = (editor, language, enabled = true) => {
  const providerRef = useRef(null)

  useEffect(() => {
    if (!editor || !enabled || !language) return

    const provider = {
      provideCompletionItems: (model, position) => {
        const textUntilPosition = model.getValueInRange({
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column
        })

        const word = model.getWordUntilPosition(position)
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn
        }

        // Only trigger on certain patterns or when user types specific characters
        const triggerPatterns = ['//', '/*', 'function', 'const', 'let', 'var', 'class', 'async']
        const shouldTrigger = triggerPatterns.some(pattern => 
          textUntilPosition.toLowerCase().includes(pattern.toLowerCase())
        )

        if (!shouldTrigger && word.word.length < 3) {
          return { suggestions: [] }
        }

        // Return a Promise for async completion
        return new Promise((resolve) => {
          // Set a timeout to prevent hanging
          const timeout = setTimeout(() => {
            resolve({ suggestions: [] })
          }, 2000) // 2 second timeout

          // Call AI API for suggestions
          fetch('/api/ai/complete', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              code: textUntilPosition,
              language: language,
              position: {
                line: position.lineNumber,
                column: position.column
              },
              currentWord: word.word
            })
          })
          .then(response => {
            clearTimeout(timeout)
            if (response.ok) {
              return response.json()
            }
            return { suggestions: [] }
          })
          .then(data => {
            if (data.suggestions && data.suggestions.length > 0) {
              resolve({
                suggestions: data.suggestions.map((suggestion, index) => ({
                  label: suggestion.text,
                  kind: monaco.languages.CompletionItemKind.Function,
                  insertText: suggestion.text,
                  range: range,
                  detail: suggestion.detail || 'AI Suggestion',
                  documentation: suggestion.documentation || '',
                  sortText: `0${index}` // Prioritize AI suggestions
                }))
              })
            } else {
              resolve({ suggestions: [] })
            }
          })
          .catch(error => {
            clearTimeout(timeout)
            console.log('AI completion error:', error)
            resolve({ suggestions: [] }) // Return empty on error
          })
        })
      },

      triggerCharacters: ['.', '(', '[', '{', ' ', '\n']
    }

    const disposable = monaco.languages.registerCompletionItemProvider(language, provider)
    providerRef.current = disposable

    return () => {
      if (providerRef.current) {
        providerRef.current.dispose()
        providerRef.current = null
      }
    }
  }, [editor, language, enabled])
}

