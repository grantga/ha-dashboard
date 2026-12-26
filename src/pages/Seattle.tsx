import { useState } from 'react';
import { Box, Button, Grid, Stack, Typography } from '@mui/material';
import EvStationIcon from '@mui/icons-material/EvStation';
import CableIcon from '@mui/icons-material/Cable';
import BoltIcon from '@mui/icons-material/Bolt';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { useService } from '@hakit/core';
import Layout from '../components/house/Layout';
import DashboardCard from '../components/DashboardCard';
import {
  CameraCard,
  MediaPlayerSummary,
  RoomLinkCard,
  SectionTitle,
  SensorTile,
  StatTile,
  ThermostatCard,
} from '../components/house/Cards';
import { HOUSE_ACCENTS, isAvailable, titleCase, useSafeEntity } from '../components/house/shared';
import { CHARGEPOINT, SEATTLE, TRANE_HOLD_SWITCH, TRANE_HUMIDITY, TRANE_OUTDOOR_TEMP } from '../config/houses';

const ACCENT = HOUSE_ACCENTS.seattle.main;

function TraneSection() {
  const hold = useSafeEntity(TRANE_HOLD_SWITCH);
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
      accent='seattle'
      detail={hold ? (onHold ? 'Permanent hold — schedule paused' : 'Running on schedule') : 'Hold switch unavailable'}
      actions={
        <Stack spacing={1.5}>
          <Grid container spacing={1.5}>
            <Grid item xs={6}>
              <SensorTile icon={<WaterDropIcon sx={{ fontSize: 19 }} />} label='Humidity' entityId={TRANE_HUMIDITY} accent={ACCENT} />
            </Grid>
            <Grid item xs={6}>
              <SensorTile
                icon={<DeviceThermostatIcon sx={{ fontSize: 19 }} />}
                label='Outdoor'
                entityId={TRANE_OUTDOOR_TEMP}
                accent={ACCENT}
              />
            </Grid>
          </Grid>
          <Button
            variant='contained'
            size='large'
            startIcon={<ScheduleIcon />}
            disabled={!onHold || busy}
            onClick={resume}
            sx={{ minHeight: 52, borderRadius: '14px', fontSize: '1rem' }}
          >
            {onHold ? 'Resume schedule' : 'On schedule'}
          </Button>
        </Stack>
      }
    />
  );
}

function SensorTextTile({ icon, label, entityId }: { icon: React.ReactNode; label: string; entityId: string }) {
  const entity = useSafeEntity(entityId);
  const available = isAvailable(entity);
  return (
    <StatTile
      icon={icon}
      label={label}
      value={available ? titleCase(entity!.state) : '--'}
      sub={available ? undefined : 'Unavailable'}
      accent={ACCENT}
    />
  );
}

function ChargePointCard() {
  return (
    <DashboardCard contentPadding={{ xs: 2.5, sm: 3 }} sx={{ height: '100%', borderRadius: '20px' }}>
      <Stack spacing={2} sx={{ height: '100%' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Typography variant='h6' sx={{ flex: 1 }}>
            EV Charger
          </Typography>
          <EvStationIcon sx={{ color: ACCENT }} />
        </Box>
        <Grid container spacing={1.5}>
          <Grid item xs={6}>
            <SensorTextTile icon={<EvStationIcon sx={{ fontSize: 19 }} />} label='State' entityId={CHARGEPOINT.state} />
          </Grid>
          <Grid item xs={6}>
            <SensorTextTile icon={<CableIcon sx={{ fontSize: 19 }} />} label='Cable' entityId={CHARGEPOINT.cable} />
          </Grid>
          <Grid item xs={6}>
            <SensorTile icon={<BoltIcon sx={{ fontSize: 19 }} />} label='Power' entityId={CHARGEPOINT.power} digits={1} accent={ACCENT} />
          </Grid>
          <Grid item xs={6}>
            <SensorTile
              icon={<ShowChartIcon sx={{ fontSize: 19 }} />}
              label='Session energy'
              entityId={CHARGEPOINT.energy}
              digits={1}
              accent={ACCENT}
            />
          </Grid>
        </Grid>
      </Stack>
    </DashboardCard>
  );
}

export default function SeattlePage() {
  return (
    <Layout title='Seattle' subtitle='Thermostat, charger, cameras, and rooms'>
      <Stack spacing={{ xs: 3, sm: 4 }}>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          <Grid item xs={12} md={7}>
            <TraneSection />
          </Grid>
          <Grid item xs={12} md={5}>
            <ChargePointCard />
          </Grid>
        </Grid>

        <Stack spacing={1.75}>
          <SectionTitle>Cameras</SectionTitle>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {SEATTLE.cameras.map(camera => (
              <Grid item xs={12} sm={6} lg={4} key={camera.id}>
                <CameraCard config={camera} />
              </Grid>
            ))}
          </Grid>
        </Stack>

        <Stack spacing={1.75}>
          <SectionTitle>Rooms</SectionTitle>
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {SEATTLE.rooms.map(room => (
              <Grid item xs={6} sm={4} lg={3} key={room.id}>
                <RoomLinkCard
                  room={room}
                  href={room.basement ? '/seattle/basement' : `/seattle/rooms/${room.id}`}
                  statusEntityId={room.basement ? 'media_player.epson_5050ub' : undefined}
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
      </Stack>
    </Layout>
  );
}
