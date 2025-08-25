export const enableMocking = async (enableMocking: boolean | undefined) => {
    if (enableMocking) {
        const { worker } = await import('./browser');

        return await worker.start();
    }
};
