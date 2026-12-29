// Keep a single master. Pages needs smaller static assets than the 98 MiB film.
export const filmPath = '/videos/motionkit-v3.mp4';
export const filmSize = 102880370;
export const partSize = 20 * 1024 * 1024;
export const partPath = index => '/videos/motionkit-v3/' + index + '.bin';
