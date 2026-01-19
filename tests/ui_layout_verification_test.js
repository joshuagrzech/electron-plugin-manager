const fs = require('fs')
const path = require('path')
const assert = require('assert')

const mainCssPath = path.join(__dirname, '../src/renderer/src/assets/main.css')

describe('UI Layout CSS Verification', () => {
  it('should not have centering styles in main.css body', () => {
    const cssContent = fs.readFileSync(mainCssPath, 'utf8')

    // Check for body centering
    // We want to ensure 'display: flex' and 'justify-content: center' are NOT in the body block
    // This is a naive check but sufficient for this refactor task

    // We look for the body block
    const bodyMatch = cssContent.match(/body\s*{([^}]*)}/)
    if (bodyMatch) {
      const bodyContent = bodyMatch[1]
      assert.ok(
        !bodyContent.includes('justify-content: center'),
        'body should not have justify-content: center'
      )
      // Note: display: flex might be used for other things, but here it was used for centering.
      // Ideally we want width: 100% instead.
    }
  })

  it('should not have centering styles in #root', () => {
    const cssContent = fs.readFileSync(mainCssPath, 'utf8')

    // Check for #root centering
    const rootMatch = cssContent.match(/#root\s*{([^}]*)}/)
    if (rootMatch) {
      const rootContent = rootMatch[1]
      assert.ok(
        !rootContent.includes('justify-content: center'),
        '#root should not have justify-content: center'
      )
      assert.ok(
        !rootContent.includes('margin-bottom: 80px'),
        '#root should not have margin-bottom: 80px'
      )
    }
  })
})
