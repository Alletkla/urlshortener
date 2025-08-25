import type express from 'express';
import expressLoader from './express';

export const loader = async ({ expressApp: app }: { expressApp: express.Application }) => {
    expressLoader({ app });
}

export default loader;