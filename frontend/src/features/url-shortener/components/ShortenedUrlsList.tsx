import type { ShortenedUrl } from '../../../types/url'

interface ShortenedUrlsListProps {
    shortenedUrls: ShortenedUrl[]
    copiedId: string | null
    onCopy: (shortUrl: string) => Promise<void>
}

export function ShortenedUrlsList({ shortenedUrls, copiedId, onCopy }: ShortenedUrlsListProps) {
    if (shortenedUrls.length === 0) return null

    return (
        <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                Your Shortened URLs
            </h2>
            <div className="space-y-4">
                {shortenedUrls.map((url, index) => (
                    <div
                        key={index}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                    >
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-500 mb-1">Original URL</p>
                                <p className="text-gray-900 truncate">{url.originalUrl}</p>
                                <p className="text-sm text-gray-500 mt-2 mb-1">Shortened URL</p>
                                <p className="text-blue-600 font-mono text-lg">{url.shortUrl}</p>
                            </div>
                            <button
                                onClick={() => onCopy(url.shortUrl)}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${copiedId === url.shortUrl
                                    ? 'bg-green-100 text-green-700 border border-green-300'
                                    : 'bg-gray-100 text-white hover:bg-gray-200 border border-gray-300'
                                    }`}
                            >
                                {copiedId === url.shortUrl ? 'Copied!' : 'Copy'}
                            </button>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-100">
                            <p className="text-xs text-gray-400">
                                Created: {new Date(url.createdAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
