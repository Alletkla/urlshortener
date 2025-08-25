import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { networkDelay } from '../utils';

const exampleUrls = [
    {
        fullUrl: 'https://www.google.com',
        shortUrl: `${env.SITE_URL}/123aBc`,
    },
    {
        fullUrl: 'https://www.youtube.com',
        shortUrl: `${env.SITE_URL}/456DEf`,
    },
    {
        fullUrl: 'https://www.wikipedia.org',
        shortUrl: `${env.SITE_URL}/789GHI`,
    },
];

const getRandomExampleUrl = () => {
    return exampleUrls[Math.floor(Math.random() * exampleUrls.length)];
};

export const handlers = [
    http.get(`${env.API_URL}/status`, async () => {
        await networkDelay();
        return HttpResponse.json({ ok: true });
    }),
    http.get(`${env.API_URL}/`, async () => {
        await networkDelay();
        return HttpResponse.json({
            success: true,
            data: {
                fullUrl: getRandomExampleUrl().fullUrl,
            },
        });
    }),
    http.post(`${env.API_URL}/`, async () => {
        await networkDelay();
        return HttpResponse.json({
            success: true,
            data: {
                shortUrl: getRandomExampleUrl().shortUrl,
                originalUrl: getRandomExampleUrl().fullUrl,
            },
        });
    }),
];
