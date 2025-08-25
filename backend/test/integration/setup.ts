import loader from '@/loaders';
import express from 'express';

export const setupProxyExpressApp = async () => {
    const app = express();
    let baseUrl: string;
    let server: any;

    await loader({ expressApp: app });

    // Check if we're running under Optic proxy
    const proxyUrl = process.env.OPTIC_PROXY;
    if (proxyUrl) {
        baseUrl = proxyUrl;
    } else {
        // Fallback to local server for direct testing
        server = app.listen(0);
        const port = server.address().port;
        baseUrl = `http://localhost:${port}`;
    }

    return { app, baseUrl };
};