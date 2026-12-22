import { useState } from 'react';
import { Box, Button, Grid, Stack, Typography } from '@mui/material';
import { useEntity, useService, type EntityName } from '@hakit/core';
import Layout from '../components/house/Layout';
import DashboardCard from '../components/DashboardCard';
import { CameraCard, MediaPlayerSummary, RoomLinkCard, SectionTitle, SensorStat, Stat, ThermostatCard } from '../components/house/Cards';
import { CHARGEPOINT, SEATTLE, TRANE_HOLD_SWITCH, TRANE_HUMIDITY, TRANE_OUTDOOR_TEMP } from '../config/houses';

function TraneSection() {
  const hold = useEntity(TRANE_HOLD_SWITCH as EntityName, { returnNullIfNotFound: true });
  const switchService = useService('switch') as unknown as {
    turnOff: (args: { target: string }) => Promise<void>;
  };
  const [busy, setBusy] = useState(false);
  const onHold = hold?.state === 'on';

  const resume = async () => {
    setBusy(true);
    try {
      await switchService.turnOff({ target: TRANE_HOLD_SWITCH });
    } catch {
      // Hold chip reflects whatever HA reports.
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThermostatCard
      config={SEATTLE.thermostats[0]}
      detail={hold ? (onHold ? 'Permanent hold — schedule paused' : 'Running on schedule') : 'Hold switch unavailable'}
      actions={
        <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap' useFlexGap>
          <Button variant='contained' disabled={!onHold || busy} onClick={resume}>
            Resume schedule
          </Button>
          <SensorStat label='Humidity' entityId={TRANE_HUMIDITY} />
          <SensorStat label='Outdoor' entityId={TRANE_OUTDOOR_TEMP} />
        </Stack>
      }
    />
  );
}

function ChargePointCard() {
  return (
    <DashboardCard contentPadding={{ xs: 2, sm: 2.5 }} sx={{ height: '100%' }}>
      <Stack spacing={1.5}>
        <Typography variant='h6'>EV Charger</Typography>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <SensorTextStat label='State' entityId={CHARGEPOINT.state} />
          <SensorTextStat label='Cable' entityId={CHARGEPOINT.cable} />
          <SensorStat label='Power' entityId={CHARGEPOINT.power} digits={1} />
          <SensorStat label='Session energy' entityId={CHARGEPOINT.energy} digits={1} />
        </Box>
      </Stack>
    </DashboardCard>
  );
}

function SensorTextStat({ label, entityId }: { label: string; entityId: string }) {
  const entity = useEntity(entityId as EntityName, { returnNullIfNotFound: true });
  const available = !!entity && entity.state !== 'unavailable' && entity.state !== 'unknown';
  return <Stat label={label} value={available ? entity.state : '--'} sub={available ? undefined : 'Unavailable'} />;
}

export default function SeattlePage() {
  return (
    <Layout title='Seattle' subtitle='Thermostat, charger, rooms, and cameras'>
      <Stack spacing={{ xs: 3, sm: 4 }}>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          <Grid item xs={12} md={7}>
            <TraneSection />
          </Grid>
          <Grid item xs={12} md={5}>
            <ChargePointCard />
          </Grid>
        </Grid>

        <Stack spacing={1.5}>
          <SectionTitle>Rooms</SectionTitle>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {SEATTLE.rooms.map(room => (
              <Grid item xs={12} sm={6} lg={4} key={room.id}>
                <RoomLinkCard
                  room={room}
                  href={room.basement ? '/seattle/basement' : `/seattle/rooms/${room.id}`}
                  summary={
                    room.basement ? (
                      <>
                        <MediaPlayerSummary entityId='media_player.epson_5050ub' label='Projector' /> ·{' '}
                        <MediaPlayerSummary entityId='media_player.rx_v6a_bf8066' label='Receiver' />
                      </>
                    ) : (
                      room.mediaPlayerIds.map((id, index) => (
                        <span key={id}>
                          {index > 0 && ' · '}
                          <MediaPlayerSummary entityId={id} />
                        </span>
                      ))
                    )
                  }
                />
              </Grid>
            ))}
          </Grid>
        </Stack>

        <Stack spacing={1.5}>
          <SectionTitle>Cameras</SectionTitle>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {SEATTLE.cameras.map(camera => (
              <Grid item xs={12} sm={6} lg={4} key={camera.id}>
                <CameraCard config={camera} />
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Stack>
    </Layout>
  );
}
