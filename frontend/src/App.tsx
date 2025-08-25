import { useState } from 'react'
import './App.css'
import { axios } from './lib/axios-client'
import type { ShortenedUrl } from './types/url'
import { Header, UrlInputForm, ShortenedUrlsList, FeaturesSection } from './features/url-shortener'

function App() {
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedUrl[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleSubmit = async (longUrl: string) => {
    setIsLoading(true)
    setError('')

    try {
      // Use your MSW mock routes with axios
      const response = await axios.post('/', {
        fullUrl: longUrl
      })

      if (response.status === 200) {
        const result = response.data

        if (result.success) {
          const newShortenedUrl: ShortenedUrl = {
            id: Math.random().toString(36).substring(2, 8),
            originalUrl: result.data.originalUrl,
            shortUrl: result.data.shortUrl,
            createdAt: new Date().toISOString(),
            clicks: 0
          }

          setShortenedUrls(prev => [newShortenedUrl, ...prev])

          // Auto-copy to clipboard
          await copyToClipboard(result.data.shortUrl)
          setCopiedId(newShortenedUrl.shortUrl)
          setTimeout(() => setCopiedId(null), 2000)
        } else {
          setError('Failed to shorten URL. Please try again.')
        }
      } else {
        setError('Failed to shorten URL. Please try again.')
      }
    } catch (err) {
      setError('Failed to shorten URL. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
    }
  }

  const handleCopy = async (shortUrl: string) => {
    await copyToClipboard(shortUrl)
    setCopiedId(shortUrl)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <Header />
        <UrlInputForm
          onSubmit={handleSubmit}
          isLoading={isLoading}
          error={error}
        />
        <ShortenedUrlsList
          shortenedUrls={shortenedUrls}
          copiedId={copiedId}
          onCopy={handleCopy}
        />
        <FeaturesSection />
      </div>
    </div>
  )
}

export default App
