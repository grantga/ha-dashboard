import { useState } from 'react';
import { Box, Button, Chip, IconButton, Slider, Stack, Typography, alpha, useTheme } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import MovieIcon from '@mui/icons-material/Movie';
import TvIcon from '@mui/icons-material/Tv';
import ComputerIcon from '@mui/icons-material/Computer';
import BedIcon from '@mui/icons-material/Bed';
import WeekendIcon from '@mui/icons-material/Weekend';
import KingBedIcon from '@mui/icons-material/KingBed';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import { useEntities, useService, type EntityName } from '@hakit/core';
import { HOUSE_ACCENTS, formatTemp, isAvailable, num, titleCase, useSafeEntity, type AnyEntity, type HouseAccent } from './shared';
import { Link } from 'react-router-dom';
import DashboardCard from '../DashboardCard';
import { HA_URL } from '../../lib/haUrl';
import type { CameraConfig, RoomConfig, ThermostatConfig } from '../../config/houses';

export function SectionTitle({ children }: { children: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Typography
        variant='overline'
        sx={{ color: 'text.secondary', letterSpacing: '0.14em', fontWeight: 700, fontSize: '0.72rem', lineHeight: 1 }}
      >
        {children}
      </Typography>
      <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
    </Box>
  );
}

export function StatusDot({ on, warn = false, size = 9 }: { on: boolean; warn?: boolean; size?: number }) {
  return (
    <Box
      component='span'
      sx={theme => ({
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        flexShrink: 0,
        backgroundColor: warn ? theme.palette.warning.main : on ? theme.palette.success.main : alpha(theme.palette.text.secondary, 0.45),
        boxShadow: on || warn ? `0 0 0 3px ${alpha(warn ? theme.palette.warning.main : theme.palette.success.main, 0.18)}` : 'none',
      })}
    />
  );
}

export function Pill({ label, accent, dot }: { label: string; accent?: string; dot?: boolean }) {
  return (
    <Box
      component='span'
      sx={theme => ({
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.25,
        py: 0.5,
        borderRadius: 999,
        fontSize: '0.8rem',
        fontWeight: 650,
        lineHeight: 1.2,
        color: accent ?? theme.palette.text.primary,
        backgroundColor: alpha(accent ?? theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.16 : 0.1),
        border: `1px solid ${alpha(accent ?? theme.palette.text.primary, 0.28)}`,
        whiteSpace: 'nowrap',
      })}
    >
      {dot && <StatusDot on size={7} />}
      {label}
    </Box>
  );
}

interface StatTileProps {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  accent?: string;
}

/** Compact icon stat tile used in energy / EV / hero grids. */
export function StatTile({ icon, label, value, sub, accent }: StatTileProps) {
  const theme = useTheme();
  const accentColor = accent ?? theme.palette.primary.main;
  return (
    <Box
      sx={{
        height: '100%',
        minHeight: 96,
        p: 1.75,
        borderRadius: '16px',
        backgroundColor: alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.05 : 0.04),
        border: `1px solid ${theme.palette.divider}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: accentColor }}>
        {icon}
        <Typography
          variant='overline'
          sx={{ color: 'text.secondary', letterSpacing: '0.1em', fontWeight: 700, fontSize: '0.66rem', lineHeight: 1.2 }}
        >
          {label}
        </Typography>
      </Box>
      <Typography sx={{ fontSize: '1.28rem', fontWeight: 750, lineHeight: 1.15, letterSpacing: '-0.01em', overflowWrap: 'anywhere' }}>
        {value}
      </Typography>
      {sub && (
        <Typography variant='caption' sx={{ color: 'text.secondary', lineHeight: 1.35 }}>
          {sub}
        </Typography>
      )}
    </Box>
  );
}

interface SensorTileProps {
  icon?: React.ReactNode;
  label: string;
  entityId: string;
  digits?: number;
  accent?: string;
  sub?: React.ReactNode;
}

export function SensorTile({ icon, label, entityId, digits = 0, accent, sub }: SensorTileProps) {
  const entity = useSafeEntity(entityId);
  if (!isAvailable(entity)) return <StatTile icon={icon} label={label} value='--' sub='Unavailable' accent={accent} />;
  const unit = typeof entity!.attributes.unit_of_measurement === 'string' ? entity!.attributes.unit_of_measurement : '';
  const parsed = Number(entity!.state);
  const value = Number.isFinite(parsed) ? `${parsed.toFixed(digits)}${unit ? ` ${unit}` : ''}` : titleCase(entity!.state);
  return <StatTile icon={icon} label={label} value={value} sub={sub} accent={accent} />;
}

/** Back-compat inline stat (label over value), kept for small summaries. */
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
  accent?: HouseAccent;
  /** Extra line under the mode, e.g. hold status. */
  detail?: string;
  actions?: React.ReactNode;
}

export function ThermostatCard({ config, accent = 'seattle', detail, actions }: ThermostatCardProps) {
  const theme = useTheme();
  const entity = useSafeEntity(config.entityId);
  const climateService = useService('climate') as unknown as {
    setTemperature: (args: { target: string; serviceData: { temperature: number } }) => Promise<void>;
  };
  const [busy, setBusy] = useState(false);

  const available = isAvailable(entity);
  const current = entity?.attributes.current_temperature;
  const target = num(entity?.attributes.temperature);
  const action = typeof entity?.attributes.hvac_action === 'string' ? entity.attributes.hvac_action : null;
  const modeLabel = available ? titleCase(action && action !== 'idle' ? action : entity!.state) : 'Unavailable';
  const accentColor = HOUSE_ACCENTS[accent].main;
  // Dial fill across a 40-85°F target range.
  const dialPct = target === null ? 0 : Math.min(100, Math.max(0, ((target - 40) / 45) * 100));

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

  const stepButtonSx = {
    width: 52,
    height: 52,
    borderRadius: '50%',
    border: '1px solid',
    borderColor: 'divider',
    backgroundColor: alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.06 : 0.04),
    color: 'text.primary',
    '&:hover': { backgroundColor: alpha(accentColor, 0.18), borderColor: accentColor },
    '&.Mui-disabled': { opacity: 0.35 },
  } as const;

  return (
    <DashboardCard contentPadding={{ xs: 2.5, sm: 3 }} sx={{ height: '100%', borderRadius: '20px' }}>
      <Stack spacing={2} sx={{ height: '100%' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: accentColor,
              backgroundColor: alpha(accentColor, theme.palette.mode === 'dark' ? 0.16 : 0.12),
            }}
          >
            <ThermostatIcon />
          </Box>
          <Typography variant='h6' sx={{ flex: 1, minWidth: 0 }} noWrap>
            {config.name}
          </Typography>
          <Pill label={modeLabel} accent={action === 'heating' ? '#f59e0b' : undefined} dot={available && action === 'heating'} />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 3 }, flex: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='overline' sx={{ color: 'text.secondary', letterSpacing: '0.12em', fontWeight: 700, fontSize: '0.68rem' }}>
              Inside
            </Typography>
            <Typography sx={{ fontSize: { xs: '3.4rem', sm: '4rem' }, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.03em' }}>
              {formatTemp(current)}
            </Typography>
            {detail && (
              <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1 }}>
                {detail}
              </Typography>
            )}
          </Box>

          <Stack alignItems='center' spacing={1.25}>
            <Box
              sx={{
                width: 128,
                height: 128,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `conic-gradient(from 210deg, ${accentColor} ${dialPct * 0.83}%, ${alpha(theme.palette.text.primary, 0.12)} ${dialPct * 0.83}% 83%, transparent 83%)`,
              }}
            >
              <Box
                sx={{
                  width: 106,
                  height: 106,
                  borderRadius: '50%',
                  backgroundColor: theme.palette.background.paper,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `inset 0 0 0 1px ${theme.palette.divider}`,
                }}
              >
                <Typography
                  variant='overline'
                  sx={{ color: 'text.secondary', letterSpacing: '0.12em', fontWeight: 700, fontSize: '0.62rem', lineHeight: 1.2 }}
                >
                  Target
                </Typography>
                <Typography sx={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                  {formatTemp(target)}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <IconButton
                aria-label='Lower target temperature'
                disabled={!available || target === null || busy}
                onClick={() => adjust(-1)}
                sx={stepButtonSx}
              >
                <RemoveIcon />
              </IconButton>
              <IconButton
                aria-label='Raise target temperature'
                disabled={!available || target === null || busy}
                onClick={() => adjust(1)}
                sx={stepButtonSx}
              >
                <AddIcon />
              </IconButton>
            </Box>
          </Stack>
        </Box>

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

  const motionInfo = (() => {
    if (!motion) return { label: 'Motion sensor unavailable', recent: false };
    const eventType = motion.attributes.event_type;
    if (typeof eventType === 'string' && motion.last_changed) {
      const when = new Date(motion.last_changed);
      const recent = Date.now() - when.getTime() < 60 * 60 * 1000;
      return {
        label: `Last ${titleCase(eventType.replace(/^camera_/, ''))} ${when.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`,
        recent,
      };
    }
    return { label: 'No motion recorded', recent: false };
  })();

  return (
    <DashboardCard contentPadding={0} noPadding sx={{ overflow: 'hidden', borderRadius: '20px', height: '100%' }}>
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
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 38%, transparent 62%)',
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: 10,
            right: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 1,
          }}
        >
          {motionInfo.recent ? <Pill label='Motion' accent='#f59e0b' dot /> : <span />}
          <Chip
            size='small'
            label={available ? titleCase(camera!.state) : 'Unavailable'}
            sx={{ backdropFilter: 'blur(8px)', backgroundColor: 'rgba(0,0,0,0.45)', color: '#fff', fontWeight: 600 }}
          />
        </Box>
        <Box sx={{ position: 'absolute', left: 14, right: 14, bottom: 12, color: '#fff' }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 700, lineHeight: 1.25, textShadow: '0 1px 8px rgba(0,0,0,0.6)' }} noWrap>
            {config.name}
          </Typography>
          <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.82)', textShadow: '0 1px 6px rgba(0,0,0,0.6)' }} noWrap>
            {motionInfo.label}
          </Typography>
        </Box>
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

const ROOM_ICONS: Record<string, React.ElementType> = {
  basement: MovieIcon,
  den: TvIcon,
  office: ComputerIcon,
  'maxs-room': BedIcon,
  'alexs-room': BedIcon,
  'living-room': WeekendIcon,
  'master-bedroom': KingBedIcon,
};

interface RoomLinkCardProps {
  room: RoomConfig;
  href: string;
  summary?: React.ReactNode;
  /** Entity whose on/off state drives the status dot. */
  statusEntityId?: string;
}

export function RoomLinkCard({ room, href, summary, statusEntityId }: RoomLinkCardProps) {
  const theme = useTheme();
  const status = useSafeEntity(statusEntityId ?? room.mediaPlayerIds[0] ?? '');
  const isOn = isAvailable(status) && !['off', 'standby'].includes(status!.state);
  const Icon = ROOM_ICONS[room.id] ?? MeetingRoomIcon;

  return (
    <Box component={Link} to={href} sx={{ display: 'block', height: '100%', textDecoration: 'none', color: 'inherit' }}>
      <DashboardCard
        contentPadding={{ xs: 2, sm: 2.25 }}
        sx={{
          height: '100%',
          borderRadius: '20px',
          transition: 'border-color 0.18s ease, transform 0.18s ease',
          '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)' },
          '&:active': { transform: 'translateY(0)' },
        }}
      >
        <Stack spacing={1.25} sx={{ height: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isOn ? theme.palette.primary.main : theme.palette.text.secondary,
                backgroundColor: alpha(
                  isOn ? theme.palette.primary.main : theme.palette.text.primary,
                  theme.palette.mode === 'dark' ? 0.14 : 0.08
                ),
              }}
            >
              <Icon />
            </Box>
            <Box sx={{ flex: 1 }} />
            <StatusDot on={isOn} />
            <ChevronRightIcon sx={{ color: 'text.secondary', mt: '-2px' }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant='subtitle1' sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap>
              {room.name}
            </Typography>
            {summary && (
              <Typography
                variant='body2'
                sx={{
                  color: 'text.secondary',
                  lineHeight: 1.4,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {summary}
              </Typography>
            )}
          </Box>
        </Stack>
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
  const theme = useTheme();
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
    <DashboardCard contentPadding={{ xs: 2.5, sm: 3 }} sx={{ height: '100%', borderRadius: '20px' }}>
      <Stack spacing={2}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isOn ? theme.palette.primary.main : theme.palette.text.secondary,
              backgroundColor: alpha(
                isOn ? theme.palette.primary.main : theme.palette.text.primary,
                theme.palette.mode === 'dark' ? 0.14 : 0.08
              ),
            }}
          >
            <TvIcon />
          </Box>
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
          <StatusDot on={isOn} />
          <IconButton
            aria-label={`Toggle power for ${name}`}
            disabled={!available}
            onClick={() => call(() => service.toggle({ target: entityId }))}
            sx={{
              width: 48,
              height: 48,
              border: '1px solid',
              borderColor: isOn ? 'primary.main' : 'divider',
              color: isOn ? 'primary.main' : 'text.secondary',
              backgroundColor: isOn ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
            }}
          >
            <PowerSettingsNewIcon />
          </IconButton>
        </Box>

        {available && mediaTitle && (
          <Box
            sx={{
              p: 2,
              borderRadius: '16px',
              backgroundColor: alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.05 : 0.04),
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Typography variant='subtitle1' sx={{ fontWeight: 700 }} noWrap>
              {mediaTitle}
            </Typography>
            {mediaArtist && (
              <Typography variant='body2' sx={{ color: 'text.secondary' }} noWrap>
                {mediaArtist}
              </Typography>
            )}
            {(entity!.state === 'playing' || entity!.state === 'paused') && (
              <Button
                variant='contained'
                startIcon={entity!.state === 'playing' ? <PauseIcon /> : <PlayArrowIcon />}
                sx={{ mt: 1.5, minHeight: 44, borderRadius: '12px' }}
                onClick={() => call(() => service.mediaPlayPause({ target: entityId }))}
              >
                {entity!.state === 'playing' ? 'Pause' : 'Play'}
              </Button>
            )}
          </Box>
        )}

        {available && volume !== null && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <VolumeUpIcon sx={{ color: 'text.secondary' }} />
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
              sx={{
                flex: 1,
                height: 6,
                '& .MuiSlider-thumb': { width: 24, height: 24 },
                '& .MuiSlider-rail': { opacity: 0.25 },
              }}
            />
            <Typography
              variant='body2'
              sx={{ color: 'text.secondary', minWidth: 44, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}
            >
              {Math.round((volumeDraft ?? volume) * 100)}%
            </Typography>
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
                sx={{ minHeight: 38, borderRadius: '12px', fontWeight: 600 }}
              />
            ))}
          </Box>
        )}
      </Stack>
    </DashboardCard>
  );
}
