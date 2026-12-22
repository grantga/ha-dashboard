// Production talks to Home Assistant at homeassistant.local (Grant's
// explicit instruction) regardless of any VITE_HA_URL in a local .env;
// the env var only overrides in dev builds.
export const HA_URL: string = import.meta.env.PROD
  ? 'http://homeassistant.local:8123'
  : import.meta.env.VITE_HA_URL || 'http://homeassistant.local:8123';
