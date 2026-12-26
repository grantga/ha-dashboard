import { useState } from 'react';
import { Box, Button, Grid, Stack, Typography, alpha, useTheme } from '@mui/material';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BoltIcon from '@mui/icons-material/Bolt';
import SolarPowerIcon from '@mui/icons-material/SolarPower';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import HotTubIcon from '@mui/icons-material/HotTub';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import BedtimeIcon from '@mui/icons-material/Bedtime';
import { useEntities, useService, type EntityName } from '@hakit/core';
import Layout from '../components/house/Layout';
import DashboardCard from '../components/DashboardCard';
import { CameraCard, SectionTitle, SensorTile, StatusDot, ThermostatCard } from '../components/house/Cards';
import { HOUSE_ACCENTS, type AnyEntity } from '../components/house/shared';
import { SENSE, SUNCADIA } from '../config/houses';

const WARM_UP_TARGET = 68;
const SETBACK_TARGET = 44;
const FREEZE_ALERT_F = 40;
const ACCENT = HOUSE_ACCENTS.suncadia.main;

function FreezeWatch() {
  const theme = useTheme();
  const thermostats = useEntities(SUNCADIA.thermostats.map(t => t.entityId) as EntityName[], {
    returnNullIfNotFound: true,
  }) as unknown as AnyEntity[];
  const temps = thermostats
    .map(t => (typeof t?.attributes.current_temperature === 'number' ? t.attributes.current_temperature : null))
    .filter((t): t is number => t !== null);
  const coldest = temps.length ? Math.min(...temps) : null;

  const state =
    coldest === null
      ? { color: theme.palette.warning.main, icon: <WarningAmberIcon />, text: 'Freeze watch: thermostat temperatures unavailable' }
      : coldest < FREEZE_ALERT_F
        ? {
            color: theme.palette.error.main,
            icon: <AcUnitIcon />,
            text: `Freeze risk — coldest zone is ${Math.round(coldest)}°F (alert below ${FREEZE_ALERT_F}°F)`,
          }
        : {
            color: theme.palette.success.main,
            icon: <CheckCircleIcon />,
            text: `Freeze watch OK — coldest zone ${Math.round(coldest)}°F (alert below ${FREEZE_ALERT_F}°F)`,
          };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 2,
        py: 1.5,
        borderRadius: '16px',
        color: state.color,
        backgroundColor: alpha(state.color, theme.palette.mode === 'dark' ? 0.14 : 0.1),
        border: `1px solid ${alpha(state.color, 0.35)}`,
      }}
    >
      {state.icon}
      <Typography variant='body2' sx={{ fontWeight: 650, color: 'text.primary', flex: 1 }}>
        {state.text}
      </Typography>
      <StatusDot on={coldest !== null && coldest >= FREEZE_ALERT_F} warn={coldest === null || coldest < FREEZE_ALERT_F} />
    </Box>
  );
}

function QuickActions() {
  const climateService = useService('climate') as unknown as {
    setTemperature: (args: { target: string[]; serviceData: { temperature: number } }) => Promise<void>;
  };
  const [busy, setBusy] = useState(false);
  const targets = SUNCADIA.thermostats.map(t => t.entityId);

  const setAll = async (temperature: number) => {
    setBusy(true);
    try {
      await climateService.setTemperature({ target: targets, serviceData: { temperature } });
    } catch {
      // Cards show whatever HA reports.
    } finally {
      setBusy(false);
    }
  };

  return (
    <Grid container spacing={1.5}>
      <Grid item xs={6}>
        <Button
          variant='contained'
          size='large'
          fullWidth
          startIcon={<WhatshotIcon />}
          disabled={busy}
          onClick={() => setAll(WARM_UP_TARGET)}
          sx={{
            minHeight: 56,
            borderRadius: '16px',
            fontSize: '1rem',
            backgroundColor: HOUSE_ACCENTS.suncadia.deep,
            '&:hover': { backgroundColor: ACCENT },
          }}
        >
          Warm up to {WARM_UP_TARGET}°
        </Button>
      </Grid>
      <Grid item xs={6}>
        <Button
          variant='outlined'
          size='large'
          fullWidth
          startIcon={<BedtimeIcon />}
          disabled={busy}
          onClick={() => setAll(SETBACK_TARGET)}
          sx={{ minHeight: 56, borderRadius: '16px', fontSize: '1rem' }}
        >
          Setback to {SETBACK_TARGET}°
        </Button>
      </Grid>
    </Grid>
  );
}

function SenseCard() {
  const tiles = [
    { icon: <BoltIcon sx={{ fontSize: 19 }} />, label: 'Using now', entityId: SENSE.power, digits: 0 },
    { icon: <SolarPowerIcon sx={{ fontSize: 19 }} />, label: 'Solar', entityId: SENSE.production, digits: 0 },
    { icon: <ShowChartIcon sx={{ fontSize: 19 }} />, label: 'Today', entityId: SENSE.dailyEnergy, digits: 1 },
    { icon: <HotTubIcon sx={{ fontSize: 19 }} />, label: 'Hot tub', entityId: SENSE.hotTubPower, digits: 0 },
  ];
  return (
    <DashboardCard contentPadding={{ xs: 2.5, sm: 3 }} sx={{ borderRadius: '20px' }}>
      <Stack spacing={2}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Typography variant='h6' sx={{ flex: 1 }}>
            Energy
          </Typography>
          <BoltIcon sx={{ color: ACCENT }} />
        </Box>
        <Grid container spacing={1.5}>
          {tiles.map(tile => (
            <Grid item xs={6} md={3} key={tile.label}>
              <SensorTile icon={tile.icon} label={tile.label} entityId={tile.entityId} digits={tile.digits} accent={ACCENT} />
            </Grid>
          ))}
        </Grid>
      </Stack>
    </DashboardCard>
  );
}

export default function SuncadiaPage() {
  return (
    <Layout title='Suncadia' subtitle='Nest thermostats, Sense energy, and cameras' headerExtra={<FreezeWatch />}>
      <Stack spacing={{ xs: 3, sm: 4 }}>
        <Stack spacing={1.75}>
          <SectionTitle>Thermostats</SectionTitle>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {SUNCADIA.thermostats.map(thermostat => (
              <Grid item xs={12} md={6} key={thermostat.id}>
                <ThermostatCard config={thermostat} accent='suncadia' />
              </Grid>
            ))}
          </Grid>
          <QuickActions />
        </Stack>
        <Stack spacing={1.75}>
          <SectionTitle>Cameras</SectionTitle>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {SUNCADIA.cameras.map(camera => (
              <Grid item xs={12} md={6} key={camera.id}>
                <CameraCard config={camera} />
              </Grid>
            ))}
          </Grid>
        </Stack>
        <SenseCard />
      </Stack>
    </Layout>
  );
}
