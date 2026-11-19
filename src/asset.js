// Where an image lives. On the website it is the file under public/; in the one-file offline
// build (scripts/build-offline.mjs) every image is packed into the page as a data URL in
// window.__OFFLINE_ASSETS__, keyed by the same path.
export const asset = (path) => (typeof window !== 'undefined' && window.__OFFLINE_ASSETS__?.[path]) || path

// True inside the offline file, where opening an image on its own (a data URL) is blocked.
export const isOffline = () => typeof window !== 'undefined' && !!window.__OFFLINE_ASSETS__
