import { useState } from 'react'

interface UrlInputFormProps {
    onSubmit: (url: string) => Promise<void>
    isLoading: boolean
    error: string
}

export function UrlInputForm({ onSubmit, isLoading, error }: UrlInputFormProps) {
    const [longUrl, setLongUrl] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!longUrl.trim()) return

        await onSubmit(longUrl)
        setLongUrl('')
    }

    const isValidUrl = (url: string) => {
        try {
            new URL(url)
            return true
        } catch {
            return false
        }
    }

    return (
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="longUrl" className="block text-sm font-medium text-gray-700 mb-2">
                        Enter your long URL
                    </label>
                    <div className="flex gap-3">
                        <input
                            type="url"
                            id="longUrl"
                            value={longUrl}
                            onChange={(e) => setLongUrl(e.target.value)}
                            placeholder="https://example.com/very-long-url-that-needs-shortening"
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-black"
                            required
                        />
                        <button
                            type="submit"
                            disabled={isLoading || !isValidUrl(longUrl)}
                            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Shortening...
                                </div>
                            ) : (
                                'Shorten URL'
                            )}
                        </button>
                    </div>
                    {error && (
                        <p className="text-red-600 text-sm mt-2">{error}</p>
                    )}
                </div>
            </form>
        </div>
    )
}
