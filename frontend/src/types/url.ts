export interface ShortenedUrl {
    id: string
    originalUrl: string
    shortUrl: string
    createdAt: string
    clicks?: number
}

export interface CreateShortUrlRequest {
    originalUrl: string
    customAlias?: string
}

export interface CreateShortUrlResponse {
    success: boolean
    data?: ShortenedUrl
    error?: string
}

export interface UrlStats {
    totalClicks: number
    uniqueVisitors: number
    lastClicked?: string
}
