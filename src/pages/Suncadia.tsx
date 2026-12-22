import { useState } from 'react';
import { Alert, Box, Button, Grid, Stack, Typography } from '@mui/material';
import { useEntities, useService, type EntityName } from '@hakit/core';
import Layout from '../components/house/Layout';
import DashboardCard from '../components/DashboardCard';
import { CameraCard, SectionTitle, SensorStat, ThermostatCard } from '../components/house/Cards';
import { SENSE, SUNCADIA } from '../config/houses';

const WARM_UP_TARGET = 68;
const SETBACK_TARGET = 44;
const FREEZE_ALERT_F = 40;

function FreezeWatch() {
  const thermostats = useEntities(SUNCADIA.thermostats.map(t => t.entityId) as EntityName[], {
    returnNullIfNotFound: true,
  }) as unknown as ({ state: string; attributes: Record<string, unknown> } | null)[];
  const temps = thermostats
    .map(t => (typeof t?.attributes.current_temperature === 'number' ? t.attributes.current_temperature : null))
    .filter((t): t is number => t !== null);
  const coldest = temps.length ? Math.min(...temps) : null;

  if (coldest === null) {
    return <Alert severity='warning'>Freeze watch: thermostat temperatures unavailable.</Alert>;
  }
  if (coldest < FREEZE_ALERT_F) {
    return (
      <Alert severity='error'>
        Freeze risk: coldest zone is {Math.round(coldest)}°F (alert below {FREEZE_ALERT_F}°F).
      </Alert>
    );
  }
  return (
    <Alert severity='success'>
      Freeze watch OK — coldest zone {Math.round(coldest)}°F (alert below {FREEZE_ALERT_F}°F).
    </Alert>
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
    <Stack direction='row' spacing={1.5} flexWrap='wrap' useFlexGap>
      <Button variant='contained' disabled={busy} onClick={() => setAll(WARM_UP_TARGET)}>
        Warm up to {WARM_UP_TARGET}°
      </Button>
      <Button variant='outlined' disabled={busy} onClick={() => setAll(SETBACK_TARGET)}>
        Setback to {SETBACK_TARGET}°
      </Button>
    </Stack>
  );
}

function SenseCard() {
  return (
    <DashboardCard contentPadding={{ xs: 2, sm: 2.5 }}>
      <Stack spacing={1.5}>
        <Typography variant='h6'>Energy</Typography>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <SensorStat label='Using now' entityId={SENSE.power} />
          <SensorStat label='Solar' entityId={SENSE.production} />
          <SensorStat label='Today' entityId={SENSE.dailyEnergy} digits={1} />
          <SensorStat label='Hot tub' entityId={SENSE.hotTubPower} />
        </Box>
      </Stack>
    </DashboardCard>
  );
}

export default function SuncadiaPage() {
  return (
    <Layout title='Suncadia' subtitle='Nest thermostats, Sense energy, and cameras'>
      <Stack spacing={{ xs: 3, sm: 4 }}>
        <FreezeWatch />
        <Stack spacing={1.5}>
          <SectionTitle>Thermostats</SectionTitle>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {SUNCADIA.thermostats.map(thermostat => (
              <Grid item xs={12} md={6} key={thermostat.id}>
                <ThermostatCard config={thermostat} />
              </Grid>
            ))}
          </Grid>
          <QuickActions />
        </Stack>
        <SenseCard />
        <Stack spacing={1.5}>
          <SectionTitle>Cameras</SectionTitle>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {SUNCADIA.cameras.map(camera => (
              <Grid item xs={12} md={6} key={camera.id}>
                <CameraCard config={camera} />
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Stack>
    </Layout>
  );
}
