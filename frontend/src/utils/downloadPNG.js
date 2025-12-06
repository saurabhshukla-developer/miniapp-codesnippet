import html2canvas from 'html2canvas'

export const downloadSnippetAsPNG = async (snippet, customization = {}) => {
  console.log('Download PNG - Customization:', customization)
  
  // Find the code editor wrapper element (skip the title banner)
  const codeEditorWrapper = document.getElementById('code-editor-wrapper')
  
  if (!codeEditorWrapper) {
    // Fallback: Create a temporary container if element not found
    return createFallbackPNG(snippet, customization)
  }

  // Create a wrapper with beautiful background
  const wrapper = document.createElement('div')
  wrapper.style.position = 'absolute'
  wrapper.style.left = '-9999px'
  wrapper.style.width = '1400px'
  wrapper.style.padding = '80px'
  wrapper.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  wrapper.style.fontFamily = 'system-ui, -apple-system, sans-serif'
  
  // Create background pattern container
  const bgContainer = document.createElement('div')
  bgContainer.style.position = 'relative'
  bgContainer.style.padding = '60px'
  bgContainer.style.background = 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
  bgContainer.style.borderRadius = '24px'
  bgContainer.style.backgroundImage = 'radial-gradient(circle at 3px 3px, rgba(0,0,0,0.08) 1px, transparent 0)'
  bgContainer.style.backgroundSize = '50px 50px'
  bgContainer.style.boxShadow = '0 20px 60px rgba(0,0,0,0.2)'
  bgContainer.style.overflow = 'visible' // Allow watermark to be positioned absolutely
  
  // Clone only the code editor (without title banner)
  const cloned = codeEditorWrapper.cloneNode(true)
  bgContainer.appendChild(cloned)
  
  // Add watermark/logo if provided - positioned below editor on background
  if (customization && customization.watermarkType === 'text' && customization.watermarkText && customization.watermarkText.trim()) {
    // Determine color - default to green, can be customized
    const watermarkColor = customization.watermarkColor || 'green'
    let colorValue = 'rgb(34, 197, 94)' // Green default
    if (watermarkColor === 'black') {
      colorValue = 'rgb(0, 0, 0)'
    } else if (watermarkColor === 'yellow') {
      colorValue = 'rgb(234, 179, 8)'
    } else if (watermarkColor === 'green') {
      colorValue = 'rgb(34, 197, 94)'
    }
    
    // Create watermark positioned below editor on background container
    const watermark = document.createElement('div')
    watermark.style.cssText = `
      width: 100%;
      text-align: center;
      margin-top: 3px;
      pointer-events: none;
    `
    
    // Create text with code-like styling, no background, vibrant color
    const textElement = document.createElement('p')
    textElement.style.cssText = `
      margin: 0;
      padding: 0;
      color: ${colorValue};
      font-size: 16px;
      font-weight: 500;
      font-style: italic;
      letter-spacing: 0.5px;
      font-family: 'Fira Code', 'JetBrains Mono', 'Consolas', 'Monaco', 'Courier New', monospace;
      line-height: 1.6;
      display: inline-block;
      visibility: visible;
      opacity: 1;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      white-space: nowrap;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    `
    textElement.setAttribute('data-text', customization.watermarkText)
    textElement.setAttribute('data-color', colorValue)
    textElement.textContent = customization.watermarkText
    
    watermark.appendChild(textElement)
    // Append watermark to background container, below the editor
    bgContainer.appendChild(watermark)
    
    // Force reflow to ensure rendering
    watermark.offsetHeight
    textElement.offsetHeight
  } else if (customization && customization.watermarkType === 'logo' && customization.watermarkLogo) {
    const watermark = document.createElement('div')
    watermark.style.marginTop = '30px'
    watermark.style.textAlign = 'center'
    watermark.style.paddingTop = '20px'
    watermark.style.borderTop = '1px solid rgba(0,0,0,0.1)'
    
    // Create image element and wait for it to load
    const img = document.createElement('img')
    img.src = customization.watermarkLogo
    img.alt = 'Logo'
    img.style.maxHeight = '40px'
    img.style.maxWidth = '200px'
    img.style.objectFit = 'contain'
    
    const imgContainer = document.createElement('div')
    imgContainer.style.display = 'inline-flex'
    imgContainer.style.alignItems = 'center'
    imgContainer.style.padding = '12px 24px'
    imgContainer.style.background = 'rgba(255,255,255,0.9)'
    imgContainer.style.borderRadius = '12px'
    imgContainer.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
    imgContainer.appendChild(img)
    watermark.appendChild(imgContainer)
    bgContainer.appendChild(watermark)
  }
  
  wrapper.appendChild(bgContainer)
  document.body.appendChild(wrapper)
  
  // Wait for images to load if watermark logo exists
  if (customization && customization.watermarkType === 'logo' && customization.watermarkLogo) {
    await new Promise((resolve) => {
      const img = wrapper.querySelector('img')
      if (img) {
        if (img.complete) {
          resolve()
        } else {
          img.onload = resolve
          img.onerror = resolve // Resolve even on error to not block
          setTimeout(resolve, 2000) // Timeout after 2 seconds
        }
      } else {
        resolve()
      }
    })
  }
  
  // Wait a bit for DOM to settle and ensure watermark is rendered
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Verify watermark exists in DOM before capture
  if (customization && customization.watermarkType === 'text' && customization.watermarkText) {
    const watermarkInDOM = wrapper.querySelector('[data-text]')
    console.log('Watermark in DOM before capture:', watermarkInDOM ? 'Found' : 'Not found', {
      text: customization.watermarkText,
      element: watermarkInDOM
    })
  }
  
  // Get the actual code editor element dimensions for proper alignment (for canvas drawing fallback)
  let codeEditorRight = null
  let codeEditorBottom = null
  let codeEditorEl = bgContainer.querySelector('#code-editor-wrapper')
  if (codeEditorEl) {
    // Calculate the right edge and bottom position relative to wrapper
    // Structure: wrapper (80px padding) > bgContainer (60px padding) > codeEditor
    const wrapperPadding = 80
    const bgContainerPadding = 60
    const codeEditorLeft = wrapperPadding + bgContainerPadding
    codeEditorRight = codeEditorLeft + codeEditorEl.offsetWidth
    // Bottom position: wrapper padding (top) + bgContainer padding (top) + codeEditor height
    codeEditorBottom = wrapperPadding + bgContainerPadding + codeEditorEl.offsetHeight
  }
  
  // Verify watermark is visible before capture
  if (customization && customization.watermarkType === 'text' && customization.watermarkText) {
    const watermarkEl = wrapper.querySelector('p[data-text]') || wrapper.querySelector('div[data-text]')
    if (watermarkEl) {
      const style = window.getComputedStyle(watermarkEl)
      console.log('Watermark before capture:', {
        text: watermarkEl.textContent,
        color: style.color,
        display: style.display,
        visibility: style.visibility
      })
    }
  }
  
  try {
    const canvas = await html2canvas(wrapper, {
      backgroundColor: null,
      scale: 2,
      logging: false,
      useCORS: true,
      allowTaint: true,
      windowWidth: wrapper.offsetWidth,
      windowHeight: wrapper.scrollHeight,
      onclone: (clonedDoc) => {
        // Ensure images are loaded in cloned document
        const clonedImages = clonedDoc.querySelectorAll('img')
        clonedImages.forEach(img => {
          if (img.src && !img.complete) {
            img.src = img.src // Force reload
          }
        })
      }
    })
    
    // Check if watermark was captured by html2canvas, if not draw it manually
    // html2canvas should capture it since it's in the DOM, but we'll verify and draw as backup
    if (customization && customization.watermarkType === 'text' && customization.watermarkText && customization.watermarkText.trim()) {
      // The watermark should be captured by html2canvas since it's in the DOM
      // But we'll also draw it manually to ensure it appears, positioned correctly
      const ctx = canvas.getContext('2d')
      
      // Set font properties - italic, code-like font
      ctx.font = 'italic 16px "Fira Code", "JetBrains Mono", "Consolas", "Monaco", "Courier New", monospace'
      ctx.textAlign = 'center' // Center align for horizontal centering
      ctx.textBaseline = 'bottom'
      
      // Determine color
      const watermarkColor = customization.watermarkColor || 'green'
      let colorValue = 'rgb(34, 197, 94)' // Green default
      if (watermarkColor === 'black') {
        colorValue = 'rgb(0, 0, 0)'
      } else if (watermarkColor === 'yellow') {
        colorValue = 'rgb(234, 179, 8)'
      } else if (watermarkColor === 'green') {
        colorValue = 'rgb(34, 197, 94)'
      }
      
      // Calculate position - align with snippet box bottom-center
      // Scale factor is 2, so we need to account for that
      const scale = 2
      let textX, textY
      
      // Get canvas dimensions
      const canvasWidth = canvas.width
      const canvasHeight = canvas.height
      
      if (codeEditorRight !== null && codeEditorBottom !== null) {
        // Calculate code editor center horizontally
        const wrapperPadding = 80
        const bgContainerPadding = 60
        const codeEditorLeft = wrapperPadding + bgContainerPadding
        const codeEditorCenterX = codeEditorLeft + (codeEditorEl.offsetWidth / 2)
        
        // Position below code editor box with 3px margin from top of watermark to bottom of editor
        textX = codeEditorCenterX * scale // Center horizontally
        textY = (codeEditorBottom * scale) + (3 * scale) // 3px margin below editor
      } else {
        // Fallback: Calculate based on known structure
        const wrapperPadding = 80
        const bgContainerPadding = 60
        const codeEditorLeft = wrapperPadding + bgContainerPadding
        const codeEditorWidth = (1400 - (wrapperPadding * 2)) - (bgContainerPadding * 2)
        const codeEditorCenterX = codeEditorLeft + (codeEditorWidth / 2)
        
        // Estimate code editor height (we'll use a reasonable default or measure from canvas)
        const codeEditorHeight = codeEditorEl ? codeEditorEl.offsetHeight : 400
        const fallbackCodeEditorBottom = wrapperPadding + bgContainerPadding + codeEditorHeight
        
        textX = codeEditorCenterX * scale
        textY = (fallbackCodeEditorBottom * scale) + (3 * scale) // 3px margin below editor
      }
      
      // Ensure text is within canvas bounds
      const textWidth = ctx.measureText(customization.watermarkText).width
      if (textX < textWidth / 2) {
        textX = textWidth / 2 + (16 * scale)
      }
      if (textX > canvasWidth - textWidth / 2) {
        textX = canvasWidth - textWidth / 2 - (16 * scale)
      }
      if (textY > canvasHeight) {
        textY = canvasHeight - (3 * scale)
      }
      if (textY < 0) {
        textY = (3 * scale)
      }
      
      // Draw text with selected color and shadow (this ensures it appears even if html2canvas missed it)
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)'
      ctx.shadowBlur = 3
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = 2
      ctx.fillStyle = colorValue
      ctx.fillText(customization.watermarkText, textX, textY)
      
      // Reset shadow
      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0
      
      console.log('Watermark drawn on canvas:', {
        text: customization.watermarkText,
        position: { x: textX, y: textY },
        canvasSize: { width: canvasWidth, height: canvasHeight },
        color: colorValue,
        codeEditorRight,
        codeEditorBottom,
        scale
      })
    }
    
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${snippet.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_snippet.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }, 'image/png')
  } finally {
    document.body.removeChild(wrapper)
  }
}

async function createFallbackPNG(snippet, customization = {}) {
  // Create Carbon/Ray.so style fallback design with beautiful background
  const container = document.createElement('div')
  container.style.position = 'absolute'
  container.style.left = '-9999px'
  container.style.width = '1400px'
  container.style.padding = '80px'
  container.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif'
  
  // Background pattern container
  const bgContainer = document.createElement('div')
  bgContainer.style.position = 'relative'
  bgContainer.style.padding = '60px'
  bgContainer.style.background = 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
  bgContainer.style.borderRadius = '24px'
  bgContainer.style.backgroundImage = 'radial-gradient(circle at 3px 3px, rgba(0,0,0,0.08) 1px, transparent 0)'
  bgContainer.style.backgroundSize = '50px 50px'
  bgContainer.style.boxShadow = '0 20px 60px rgba(0,0,0,0.2)'
  bgContainer.style.overflow = 'visible' // Allow watermark to be positioned absolutely
  
  // Code Editor Container (NO TITLE - as requested)
  bgContainer.innerHTML = `
    <!-- Code Editor Container -->
    <div style="background: #1e1e1e; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.4);">
      <!-- Header Bar with macOS controls -->
      <div style="background: #2d2d2d; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #3d3d3d;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <!-- macOS Window Controls -->
          <div style="display: flex; gap: 8px; margin-right: 12px;">
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #ff5f57;"></div>
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #ffbd2e;"></div>
            <div style="width: 12px; height: 12px; border-radius: 50%; background: #28ca42;"></div>
          </div>
          <span style="color: #d4d4d4; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">${snippet.language}</span>
        </div>
        <div style="display: flex; gap: 20px; align-items: center;">
          <div style="display: flex; align-items: center; gap: 6px; color: #858585; font-size: 14px;">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="display: inline-block;">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span style="font-weight: 500;">${snippet.views || 0}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; color: #858585; font-size: 14px;">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" style="display: inline-block;">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span style="font-weight: 500;">${snippet.likes || 0}</span>
          </div>
        </div>
      </div>
      
      <!-- Code Display -->
      <pre style="margin: 0; padding: 40px; background: #1e1e1e; color: #d4d4d4; font-family: 'Fira Code', 'Consolas', 'Monaco', 'Courier New', monospace; font-size: 16px; line-height: 2; overflow-x: auto; white-space: pre-wrap; word-wrap: break-word; border: none; letter-spacing: 0.3px;"><code style="color: inherit;">${escapeHtml(snippet.code)}</code></pre>
    </div>
    ${customization && customization.watermarkType === 'text' && customization.watermarkText && customization.watermarkText.trim() ? (() => {
      const watermarkColor = customization.watermarkColor || 'green'
      let colorValue = 'rgb(34, 197, 94)' // Green
      if (watermarkColor === 'black') colorValue = 'rgb(0, 0, 0)'
      else if (watermarkColor === 'yellow') colorValue = 'rgb(234, 179, 8)'
      else if (watermarkColor === 'green') colorValue = 'rgb(34, 197, 94)'
      return `
      <div style="margin-top: 20px; text-align: right; width: 100%; padding-right: 0;">
        <p style="margin: 0; padding: 0; color: ${colorValue}; font-size: 16px; font-weight: 500; font-style: italic; letter-spacing: 0.5px; font-family: 'Fira Code', 'JetBrains Mono', 'Consolas', 'Monaco', 'Courier New', monospace; line-height: 1.6; display: inline-block; visibility: visible; opacity: 1; white-space: nowrap; text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);" data-text="${escapeHtml(customization.watermarkText)}" data-color="${colorValue}">${escapeHtml(customization.watermarkText)}</p>
      </div>
    `
    })() : ''}
    ${customization && customization.watermarkType === 'logo' && customization.watermarkLogo ? `
      <div style="margin-top: 30px; text-align: center; padding-top: 20px; border-top: 1px solid rgba(0,0,0,0.1);">
        <div style="display: inline-flex; align-items: center; padding: 12px 24px; background: rgba(255,255,255,0.9); border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          <img src="${customization.watermarkLogo}" alt="Logo" style="max-height: 40px; max-width: 200px; object-fit: contain; display: block;" crossorigin="anonymous" />
        </div>
      </div>
    ` : ''}
  `
  
  container.appendChild(bgContainer)
  document.body.appendChild(container)
  
  // Wait for DOM to settle
  await new Promise(resolve => setTimeout(resolve, 200))
  
  // Hide DOM watermark before capture since we'll draw it manually on canvas
  if (customization && customization.watermarkType === 'text' && customization.watermarkText) {
    const watermarkEl = container.querySelector('p[data-text]')
    if (watermarkEl) {
      watermarkEl.style.display = 'none'
    }
  }
  
  return new Promise((resolve, reject) => {
    html2canvas(container, {
      backgroundColor: null,
      scale: 2,
      logging: false,
      useCORS: true,
      allowTaint: true,
      windowWidth: container.offsetWidth,
      windowHeight: container.scrollHeight
    }).then(canvas => {
      // If watermark text exists, draw it directly on canvas (no background, italic, code-like, aligned with snippet box)
      if (customization && customization.watermarkType === 'text' && customization.watermarkText && customization.watermarkText.trim()) {
        const ctx = canvas.getContext('2d')
        
        // Set font properties - italic, code-like font
        ctx.font = 'italic 16px "Fira Code", "JetBrains Mono", "Consolas", "Monaco", "Courier New", monospace'
        ctx.textAlign = 'center' // Center align for horizontal centering
        ctx.textBaseline = 'bottom'
        
        // Determine color
        const watermarkColor = customization.watermarkColor || 'green'
        let colorValue = 'rgb(34, 197, 94)' // Green default
        if (watermarkColor === 'black') {
          colorValue = 'rgb(0, 0, 0)'
        } else if (watermarkColor === 'yellow') {
          colorValue = 'rgb(234, 179, 8)'
        } else if (watermarkColor === 'green') {
          colorValue = 'rgb(34, 197, 94)'
        }
        
        // Calculate position - align with snippet box bottom-center
        // Structure: wrapper (80px padding) > bgContainer (60px padding) > codeEditor
        const scale = 2
        const wrapperPadding = 80
        const bgContainerPadding = 60
        // Calculate center: wrapper padding + bgContainer padding + code editor width / 2
        // Code editor width = container width - 2*bgContainer padding = (1400 - 2*80) - 2*60 = 1120px
        const codeEditorWidth = (1400 - (wrapperPadding * 2)) - (bgContainerPadding * 2)
        const codeEditorLeft = wrapperPadding + bgContainerPadding
        const codeEditorCenterX = codeEditorLeft + (codeEditorWidth / 2)
        
        // Estimate code editor height - try to find it in the container or use reasonable default
        const codeEditorEl = container.querySelector('div[style*="background: #1e1e1e"]')
        const codeEditorHeight = codeEditorEl ? codeEditorEl.offsetHeight : 400
        const codeEditorBottom = wrapperPadding + bgContainerPadding + codeEditorHeight
        
        // Position below code editor box with 3px margin from top of watermark to bottom of editor
        const textX = codeEditorCenterX * scale // Center horizontally
        const textY = (codeEditorBottom * scale) + (3 * scale) // 3px margin below editor
        
        // Draw text with selected color and shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.2)'
        ctx.shadowBlur = 3
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 2
        ctx.fillStyle = colorValue
        ctx.fillText(customization.watermarkText, textX, textY)
        
        // Reset shadow
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
      }
      
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${snippet.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_snippet.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
        document.body.removeChild(container)
        resolve()
      }, 'image/png')
    }).catch(error => {
      document.body.removeChild(container)
      reject(error)
    })
  })
}

function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

