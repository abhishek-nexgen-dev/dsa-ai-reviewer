import { useEffect, useState } from 'react'
import Markdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import "prismjs/themes/prism-dark.css"
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import './App.css'
import Editor from 'react-simple-code-editor'
import socket from './socket.config.mjs'

function App() {
  const [code, setCode] = useState('')
  const [markdown, setMarkdown] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!socket.connected) {
      socket.connect()
    }

    const handleReviewResponse = ({ response }) => {
      setLoading(false)
      setMarkdown(response)
    }

    const handleReviewError = ({ error }) => {
      setLoading(false)
      setMarkdown(`❌ **Error:** ${error}`)
    }

    socket.on('reviewResponse', handleReviewResponse)
    socket.on('reviewError', handleReviewError)

    return () => {
      socket.off('reviewResponse', handleReviewResponse)
      socket.off('reviewError', handleReviewError)
      socket.disconnect()
    }
  }, [])

  let Review_Code = () => {
    if (code.trim() === '') {
      setMarkdown('❌ **Error:** Please paste your code before reviewing.')
      return
    }
    setLoading(true)
    setMarkdown('')
    socket.emit('reviewCode', { code })
  }

  return (
    <main className="min-h-screen w-screen flex flex-col lg:flex-row p-3 gap-4 bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#232526]">
      {/* Left Panel */}
      <div className="left_part w-full lg:w-1/2 h-[95vh] flex flex-col bg-gradient-to-br from-[#232526] via-[#414345] to-[#485563] rounded-2xl shadow-2xl m-2 p-6 border border-[#3a3f51]">
        <h2 className="text-[1.8vw] lg:text-[1.5vw] font-bold text-[#7ee8fa] mb-4 tracking-wide drop-shadow">Paste Your Code</h2>        <div className="code w-full h-full bg-[#181c2f] rounded-xl p-3 shadow-inner mb-4 border border-[#2d3250] overflow-auto">
          <Editor
            value={code}
            onValueChange={setCode}
            highlight={code => code}
            padding={16}
            className="bg-transparent text-[#e0e7ef] font-mono text-lg outline-none resize-none"
            style={{
              background: 'transparent',
              color: '#e0e7ef',
              fontFamily: 'monospace',
              fontSize: 18,
              minHeight: '200px',
              borderRadius: '0.75rem',
              outline: 'none',
            }}
            textareaId="codeArea"
            placeholder="Paste your code here..."
            spellCheck={false}
          />
        </div>
        <button
          onClick={Review_Code}
          className={`mt-2 px-8 py-3 bg-gradient-to-r from-[#ff512f] via-[#dd2476]  text-black font-bold rounded-xl shadow-lg  transition-all duration-300 tracking-wider text-xl ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center gap-2 w-full justify-center">
              <span className="animate-pulse">Reviewing...</span>
           
            </span>
          ) : 'Review Code'}
        </button>
      </div>

      {/* Right Panel */}
      <div className="right_part w-full lg:w-1/2 h-[95vh] flex flex-col gap-4 p-6 bg-gradient-to-br from-[#41295a] via-[#2F0743] to-[#a4508b] rounded-2xl shadow-2xl m-2 border border-[#3a3f51] overflow-auto">
        <h2 className="text-2xl font-bold text-[#f8ffae] mb-2 tracking-wide drop-shadow">AI Review & Suggestions</h2>
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <svg className="animate-spin h-10 w-10 text-[#f8ffae] mb-4 drop-shadow" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            <span className="text-[#f8ffae] text-xl font-semibold animate-pulse">Reviewing your code...</span>
          </div>
        ) : (
          <div className="w-full h-full overflow-auto text-[2.2vw] lg:text-[1vw] flex flex-col  gap-[3.5vh] custom-scrollbar">
            <Markdown
              children={markdown}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={atomOneDark}
                      language={match[1]}
                      PreTag="code"
                      customStyle={{ borderRadius: '0.75rem', fontSize: '1rem', background: '#23272e' }}
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={`px-2 py-1 rounded bg-[#23272e] text-[2.3vw] lg:text-[1.1vw] text-[#f8ffae]`} {...props}>
                      {children}
                    </code>
                  )
                }
              }}
            />
          </div>
        )}
      </div>
    </main>
  )
}

export default App
