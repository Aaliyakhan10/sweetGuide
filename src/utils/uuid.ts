import { v4 as uuidv4 } from 'uuid';

const UUID_KEY = 'sweetshield_device_uuid';

/** Generate or retrieve a persistent device UUID from localStorage */
export function getDeviceUUID(): string {
    if (typeof window === 'undefined') return '';

    let uuid = localStorage.getItem(UUID_KEY);
    if (!uuid) {
        uuid = uuidv4();
        localStorage.setItem(UUID_KEY, uuid);
    }
    return uuid;
}

/** Clear the stored UUID (used on logout/reset) */
export function clearDeviceUUID(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(UUID_KEY);
}
