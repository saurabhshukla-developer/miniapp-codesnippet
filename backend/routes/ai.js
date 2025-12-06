const express = require('express')
const router = express.Router()

// @route   POST /api/ai/suggest
// @desc    Get AI code suggestions - can rewrite code from prompt only
// @access  Public (for now, can be protected later)
router.post('/suggest', async (req, res) => {
  try {
    const { code, language, prompt } = req.body

    if (!prompt) {
      return res.status(400).json({ message: 'Prompt is required' })
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ message: 'OpenAI API key not configured' })
    }

    const OpenAI = require('openai')
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    
    // Build the system message
    let systemMessage = `You are an expert ${language || 'programming'} code assistant. `
    
    // Build the user message based on whether code exists or not
    let userMessage = ''
    
    if (code && code.trim()) {
      // User has existing code - improve/modify it
      systemMessage += `You help improve, modify, and rewrite code based on user requests.`
      userMessage = `Current ${language || 'code'}:\n\`\`\`${language || ''}\n${code}\n\`\`\`\n\nUser request: ${prompt}\n\nPlease provide the complete rewritten/improved code based on the user's request. Return ONLY the code without any explanations, markdown formatting, or code blocks. Just the pure code.`
    } else {
      // User wants to generate code from scratch based on prompt only
      systemMessage += `You generate code from scratch based on user descriptions and requirements.`
      userMessage = `User request: ${prompt}\n\nPlease generate ${language || 'code'} based on the above request. Return ONLY the code without any explanations, markdown formatting, or code blocks. Just the pure code.`
    }
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: systemMessage
        },
        {
          role: "user",
          content: userMessage
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })
    
    let suggestedCode = completion.choices[0].message.content.trim()

    // Clean up the response - remove markdown code blocks if present
    if (suggestedCode.startsWith('```')) {
      // Remove opening code block
      suggestedCode = suggestedCode.replace(/^```[\w]*\n?/, '')
      // Remove closing code block
      suggestedCode = suggestedCode.replace(/\n?```$/, '')
      suggestedCode = suggestedCode.trim()
    }

    res.json({
      suggestedCode: suggestedCode,
      message: 'Code generated successfully'
    })
  } catch (error) {
    console.error('AI suggestion error:', error)
    res.status(500).json({ 
      message: 'Failed to get AI suggestion',
      error: error.message 
    })
  }
})

// @route   POST /api/ai/complete
// @desc    Get AI code completion suggestions (for inline autocomplete)
// @access  Public
router.post('/complete', async (req, res) => {
  try {
    const { code, language, position, currentWord } = req.body

    if (!process.env.OPENAI_API_KEY) {
      return res.json({ suggestions: [] }) // Return empty if no API key
    }

    const OpenAI = require('openai')
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    
    // Get context around the cursor (last 500 characters)
    const context = code.slice(Math.max(0, code.length - 500))
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a code completion assistant. Provide short, relevant code completions for ${language || 'programming'} code. Return only the completion text, not explanations.`
        },
        {
          role: "user",
          content: `Context:\n\`\`\`${language || ''}\n${context}\n\`\`\`\n\nCurrent word: "${currentWord}"\n\nProvide 3-5 short code completion suggestions (just the text to complete, max 50 characters each). Return as JSON array: [{"text": "suggestion1", "detail": "brief description"}, ...]`
        }
      ],
      temperature: 0.3,
      max_tokens: 200
    })
    
    let response = completion.choices[0].message.content.trim()
    
    // Try to parse JSON response
    try {
      // Remove markdown code blocks if present
      if (response.startsWith('```')) {
        response = response.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '').trim()
      }
      const suggestions = JSON.parse(response)
      res.json({ suggestions: Array.isArray(suggestions) ? suggestions : [] })
    } catch (parseError) {
      // If parsing fails, try to extract suggestions from text
      const lines = response.split('\n').filter(line => line.trim())
      const suggestions = lines.slice(0, 5).map(line => ({
        text: line.trim().replace(/^[-*•]\s*/, '').substring(0, 50),
        detail: 'AI suggestion'
      }))
      res.json({ suggestions })
    }
  } catch (error) {
    console.error('AI completion error:', error)
    res.json({ suggestions: [] }) // Return empty on error
  }
})

module.exports = router
