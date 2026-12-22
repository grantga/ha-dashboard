import { useState } from 'react';
import { Box, Button, Chip, IconButton, Slider, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useEntities, useEntity, useService, type EntityName } from '@hakit/core';
import { Link } from 'react-router-dom';
import DashboardCard from '../DashboardCard';
import { HA_URL } from '../../lib/haUrl';
import type { CameraConfig, RoomConfig, ThermostatConfig } from '../../config/houses';

type AnyEntity = {
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
} | null;

function useSafeEntity(entityId: string): AnyEntity {
  return useEntity(entityId as EntityName, { returnNullIfNotFound: true }) as unknown as AnyEntity;
}

function isAvailable(entity: AnyEntity): boolean {
  return !!entity && entity.state !== 'unavailable' && entity.state !== 'unknown';
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function formatTemp(value: unknown): string {
  const n = num(value);
  return n === null ? '--°' : `${Math.round(n)}°`;
}

function titleCase(value: string): string {
  return value.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Typography variant='overline' sx={{ color: 'text.secondary', letterSpacing: '0.12em', fontWeight: 700 }}>
      {children}
    </Typography>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
        {label}
      </Typography>
      <Typography variant='h6' sx={{ lineHeight: 1.25, whiteSpace: 'nowrap' }}>
        {value}
      </Typography>
      {sub && (
        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
          {sub}
        </Typography>
      )}
    </Box>
  );
}

export function SensorStat({ label, entityId, digits = 0 }: { label: string; entityId: string; digits?: number }) {
  const entity = useSafeEntity(entityId);
  if (!isAvailable(entity)) return <Stat label={label} value='--' sub='Unavailable' />;
  const unit = typeof entity!.attributes.unit_of_measurement === 'string' ? entity!.attributes.unit_of_measurement : '';
  const parsed = Number(entity!.state);
  const value = Number.isFinite(parsed) ? `${parsed.toFixed(digits)}${unit ? ` ${unit}` : ''}` : entity!.state;
  return <Stat label={label} value={value} />;
}

export function SensorText({ entityId }: { entityId: string }) {
  const entity = useSafeEntity(entityId);
  return <>{isAvailable(entity) ? entity!.state : 'Unavailable'}</>;
}

interface ThermostatCardProps {
  config: ThermostatConfig;
  /** Extra line under the mode, e.g. hold status. */
  detail?: string;
  actions?: React.ReactNode;
}

export function ThermostatCard({ config, detail, actions }: ThermostatCardProps) {
  const entity = useSafeEntity(config.entityId);
  const climateService = useService('climate') as unknown as {
    setTemperature: (args: { target: string; serviceData: { temperature: number } }) => Promise<void>;
  };
  const [busy, setBusy] = useState(false);

  const available = isAvailable(entity);
  const current = entity?.attributes.current_temperature;
  const target = num(entity?.attributes.temperature);
  const action = typeof entity?.attributes.hvac_action === 'string' ? entity.attributes.hvac_action : null;

  const adjust = async (delta: number) => {
    if (target === null || busy) return;
    setBusy(true);
    try {
      await climateService.setTemperature({ target: config.entityId, serviceData: { temperature: target + delta } });
    } catch {
      // Entity state will simply not change; card stays honest.
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardCard contentPadding={{ xs: 2, sm: 2.5 }}>
      <Stack spacing={1.5}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ThermostatIcon color='primary' />
          <Typography variant='h6' sx={{ flex: 1 }}>
            {config.name}
          </Typography>
          <Chip
            size='small'
            label={available ? titleCase(action && action !== 'idle' ? action : entity!.state) : 'Unavailable'}
            color={available && action === 'heating' ? 'warning' : 'default'}
            variant='outlined'
          />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
              Inside
            </Typography>
            <Typography sx={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1 }}>{formatTemp(current)}</Typography>
          </Box>
          <Box sx={{ pb: 0.5 }}>
            <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
              Target
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <IconButton aria-label='Lower target temperature' disabled={!available || target === null || busy} onClick={() => adjust(-1)}>
                <RemoveIcon />
              </IconButton>
              <Typography variant='h5' sx={{ minWidth: 52, textAlign: 'center', fontWeight: 700 }}>
                {formatTemp(target)}
              </Typography>
              <IconButton aria-label='Raise target temperature' disabled={!available || target === null || busy} onClick={() => adjust(1)}>
                <AddIcon />
              </IconButton>
            </Box>
          </Box>
        </Box>
        {detail && (
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {detail}
          </Typography>
        )}
        {actions}
      </Stack>
    </DashboardCard>
  );
}

export function CameraCard({ config }: { config: CameraConfig }) {
  const camera = useSafeEntity(config.entityId);
  const motion = useSafeEntity(config.motionEntityId);
  const [imageFailed, setImageFailed] = useState(false);
  const available = isAvailable(camera);
  const picture = typeof camera?.attributes.entity_picture === 'string' ? camera.attributes.entity_picture : null;
  const pictureUrl = picture ? (picture.startsWith('http') ? picture : `${HA_URL}${picture}`) : null;

  const motionLabel = (() => {
    if (!motion) return 'Motion sensor unavailable';
    const eventType = motion.attributes.event_type;
    if (typeof eventType === 'string' && motion.last_changed) {
      const when = new Date(motion.last_changed);
      return `Last ${titleCase(eventType.replace(/^camera_/, ''))} ${when.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
    }
    return 'No motion recorded';
  })();

  return (
    <DashboardCard contentPadding={0} sx={{ overflow: 'hidden' }}>
      <Box sx={{ position: 'relative', aspectRatio: '16 / 9', bgcolor: 'action.hover' }}>
        {available && pictureUrl && !imageFailed ? (
          <Box
            component='img'
            src={pictureUrl}
            alt={`${config.name} camera snapshot`}
            onError={() => setImageFailed(true)}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary' }}>
            {available ? <VideocamIcon sx={{ fontSize: 44 }} /> : <VideocamOffIcon sx={{ fontSize: 44 }} />}
          </Box>
        )}
        <Chip
          size='small'
          label={available ? titleCase(camera!.state) : 'Unavailable'}
          sx={{ position: 'absolute', top: 10, right: 10, backdropFilter: 'blur(8px)' }}
        />
      </Box>
      <Box sx={{ p: 2 }}>
        <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
          {config.name}
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          {motionLabel}
        </Typography>
      </Box>
    </DashboardCard>
  );
}

export function CameraHealth({ cameras }: { cameras: CameraConfig[] }) {
  const states = useEntities(cameras.map(camera => camera.entityId) as EntityName[], {
    returnNullIfNotFound: true,
  }) as unknown as AnyEntity[];
  const online = states.filter(isAvailable).length;
  return (
    <>
      {online}/{cameras.length} cameras online
    </>
  );
}

export function ThermostatSummary({ config }: { config: ThermostatConfig }) {
  const entity = useSafeEntity(config.entityId);
  if (!isAvailable(entity)) return <>{config.name}: unavailable</>;
  return (
    <>
      {config.name} {formatTemp(entity!.attributes.current_temperature)} → {formatTemp(entity!.attributes.temperature)} ({entity!.state})
    </>
  );
}

export function RoomLinkCard({ room, href, summary }: { room: RoomConfig; href: string; summary?: React.ReactNode }) {
  return (
    <Box component={Link} to={href} sx={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
      <DashboardCard contentPadding={{ xs: 2, sm: 2.5 }} sx={{ '&:hover': { borderColor: 'primary.main' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='h6'>{room.name}</Typography>
            {summary && (
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                {summary}
              </Typography>
            )}
          </Box>
          <ChevronRightIcon sx={{ color: 'text.secondary' }} />
        </Box>
      </DashboardCard>
    </Box>
  );
}

export function MediaPlayerSummary({ entityId, label }: { entityId: string; label?: string }) {
  const entity = useSafeEntity(entityId);
  const name = label ?? (typeof entity?.attributes.friendly_name === 'string' ? entity.attributes.friendly_name : entityId);
  if (!entity) return <>{name}: not found</>;
  if (!isAvailable(entity)) return <>{name}: unavailable</>;
  const title = typeof entity.attributes.media_title === 'string' ? entity.attributes.media_title : null;
  return (
    <>
      {name}: {title && (entity.state === 'playing' || entity.state === 'paused') ? `${entity.state} — ${title}` : entity.state}
    </>
  );
}

export function MediaPlayerCard({ entityId }: { entityId: string }) {
  const entity = useSafeEntity(entityId);
  const service = useService('media_player') as unknown as {
    toggle: (args: { target: string }) => Promise<void>;
    volumeSet: (args: { target: string; serviceData: { volume_level: number } }) => Promise<void>;
    selectSource: (args: { target: string; serviceData: { source: string } }) => Promise<void>;
    mediaPlayPause: (args: { target: string }) => Promise<void>;
  };
  const [volumeDraft, setVolumeDraft] = useState<number | null>(null);

  const name =
    typeof entity?.attributes.friendly_name === 'string' ? entity.attributes.friendly_name : entityId.replace('media_player.', '');
  const available = isAvailable(entity);
  const volume = num(entity?.attributes.volume_level);
  const sources = Array.isArray(entity?.attributes.source_list)
    ? (entity!.attributes.source_list as unknown[]).filter((s): s is string => typeof s === 'string')
    : [];
  const currentSource = typeof entity?.attributes.source === 'string' ? entity.attributes.source : null;
  const appName = typeof entity?.attributes.app_name === 'string' ? entity.attributes.app_name : null;
  const mediaTitle = typeof entity?.attributes.media_title === 'string' ? entity.attributes.media_title : null;
  const mediaArtist = typeof entity?.attributes.media_artist === 'string' ? entity.attributes.media_artist : null;
  const isOn = available && entity!.state !== 'off' && entity!.state !== 'standby';

  const call = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch {
      // State stays as HA reports it.
    }
  };

  return (
    <DashboardCard contentPadding={{ xs: 2, sm: 2.5 }}>
      <Stack spacing={1.5}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='h6' noWrap>
              {name}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }} noWrap>
              {!entity
                ? 'Not found in Home Assistant'
                : !available
                  ? 'Unavailable'
                  : [titleCase(entity.state), appName, currentSource].filter(Boolean).join(' · ')}
            </Typography>
          </Box>
          <IconButton
            aria-label={`Toggle power for ${name}`}
            disabled={!available}
            onClick={() => call(() => service.toggle({ target: entityId }))}
            sx={{ border: '1px solid', borderColor: isOn ? 'primary.main' : 'divider', color: isOn ? 'primary.main' : 'text.secondary' }}
          >
            <PowerSettingsNewIcon />
          </IconButton>
        </Box>

        {available && mediaTitle && (
          <Box>
            <Typography variant='subtitle1' sx={{ fontWeight: 600 }} noWrap>
              {mediaTitle}
            </Typography>
            {mediaArtist && (
              <Typography variant='body2' sx={{ color: 'text.secondary' }} noWrap>
                {mediaArtist}
              </Typography>
            )}
            {(entity!.state === 'playing' || entity!.state === 'paused') && (
              <Button
                size='small'
                variant='outlined'
                sx={{ mt: 1 }}
                onClick={() => call(() => service.mediaPlayPause({ target: entityId }))}
              >
                {entity!.state === 'playing' ? 'Pause' : 'Play'}
              </Button>
            )}
          </Box>
        )}

        {available && volume !== null && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant='body2' sx={{ color: 'text.secondary', minWidth: 64 }}>
              Volume {Math.round((volumeDraft ?? volume) * 100)}%
            </Typography>
            <Slider
              aria-label={`Volume for ${name}`}
              min={0}
              max={1}
              step={0.01}
              value={volumeDraft ?? volume}
              onChange={(_, value) => setVolumeDraft(value as number)}
              onChangeCommitted={(_, value) => {
                setVolumeDraft(null);
                void call(() => service.volumeSet({ target: entityId, serviceData: { volume_level: value as number } }));
              }}
            />
          </Box>
        )}

        {available && sources.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {sources.slice(0, 12).map(source => (
              <Chip
                key={source}
                label={source}
                clickable
                color={source === currentSource ? 'primary' : 'default'}
                variant={source === currentSource ? 'filled' : 'outlined'}
                onClick={() => call(() => service.selectSource({ target: entityId, serviceData: { source } }))}
              />
            ))}
          </Box>
        )}
      </Stack>
    </DashboardCard>
  );
}
