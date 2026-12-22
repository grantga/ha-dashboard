// Production talks to Home Assistant at homeassistant.local (Grant's
// explicit instruction). VITE_HA_URL overrides it for dev builds.
export const HA_URL: string = import.meta.env.VITE_HA_URL || 'http://homeassistant.local:8123';
