import { Box, Grid, Stack, Typography, alpha, useTheme } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import VideocamIcon from '@mui/icons-material/Videocam';
import EvStationIcon from '@mui/icons-material/EvStation';
import MovieIcon from '@mui/icons-material/Movie';
import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat';
import BoltIcon from '@mui/icons-material/Bolt';
import SolarPowerIcon from '@mui/icons-material/SolarPower';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import HotTubIcon from '@mui/icons-material/HotTub';
import { useEntities, type EntityName } from '@hakit/core';
import { Link } from 'react-router-dom';
import Layout from '../components/house/Layout';
import DashboardCard from '../components/DashboardCard';
import { MediaPlayerSummary, Pill, SensorTile, StatTile, StatusDot } from '../components/house/Cards';
import { HOUSE_ACCENTS, formatTemp, isAvailable, num, titleCase, useSafeEntity, type AnyEntity } from '../components/house/shared';
import { CHARGEPOINT, HOUSES, SENSE, TRANE_OUTDOOR_TEMP, type HouseConfig } from '../config/houses';

function CameraTile({ house, accent }: { house: HouseConfig; accent: string }) {
  const states = useEntities(house.cameras.map(camera => camera.entityId) as EntityName[], {
    returnNullIfNotFound: true,
  }) as unknown as AnyEntity[];
  const online = states.filter(isAvailable).length;
  return (
    <StatTile
      icon={<VideocamIcon sx={{ fontSize: 19 }} />}
      label='Cameras'
      value={`${online}/${house.cameras.length} online`}
      sub={online === house.cameras.length ? 'All streaming' : 'Check cameras'}
      accent={accent}
    />
  );
}

function EvTile({ accent }: { accent: string }) {
  const state = useSafeEntity(CHARGEPOINT.state);
  const cable = useSafeEntity(CHARGEPOINT.cable);
  return (
    <StatTile
      icon={<EvStationIcon sx={{ fontSize: 19 }} />}
      label='EV charger'
      value={isAvailable(state) ? titleCase(state!.state) : '--'}
      sub={isAvailable(cable) ? `Cable ${cable!.state.toLowerCase()}` : 'Unavailable'}
      accent={accent}
    />
  );
}

function HouseHero({ house }: { house: HouseConfig }) {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  const accent = HOUSE_ACCENTS[house.id];
  const thermostats = useEntities(house.thermostats.map(t => t.entityId) as EntityName[], {
    returnNullIfNotFound: true,
  }) as unknown as AnyEntity[];

  const currents = thermostats.map(t => num(t?.attributes.current_temperature)).filter((t): t is number => t !== null);
  const heroTemp = currents.length ? Math.min(...currents) : null;
  const primary = thermostats[0];
  const target = num(primary?.attributes.temperature);
  const action = typeof primary?.attributes.hvac_action === 'string' ? primary.attributes.hvac_action : null;
  const modeLabel = isAvailable(primary)
    ? `${formatTemp(target)} · ${titleCase(action && action !== 'idle' ? action : primary!.state)}`
    : 'Unavailable';
  const zoneLine =
    house.thermostats.length > 1
      ? house.thermostats.map((t, i) => `${t.name} ${formatTemp(thermostats[i]?.attributes.current_temperature)}`).join('  ·  ')
      : house.thermostats[0].name;

  const gradient = dark
    ? `linear-gradient(140deg, ${alpha(accent.deep, 0.42)} 0%, ${alpha(accent.main, 0.16)} 52%, rgba(255,255,255,0.02) 100%)`
    : `linear-gradient(140deg, ${alpha(accent.main, 0.22)} 0%, ${alpha(accent.main, 0.08)} 55%, rgba(255,255,255,0.4) 100%)`;

  return (
    <Box component={Link} to={house.path} sx={{ display: 'block', height: '100%', textDecoration: 'none', color: 'inherit' }}>
      <DashboardCard
        contentPadding={{ xs: 2.75, sm: 3.5 }}
        sx={{
          height: '100%',
          borderRadius: '24px',
          backgroundImage: gradient,
          borderColor: alpha(accent.main, dark ? 0.35 : 0.3),
          transition: 'transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
          '&:hover': {
            transform: 'translateY(-3px)',
            borderColor: alpha(accent.main, 0.65),
            boxShadow: `0 18px 44px ${alpha(accent.deep, dark ? 0.35 : 0.22)}`,
          },
          '&:active': { transform: 'translateY(-1px)' },
        }}
      >
        <Stack spacing={2.5} sx={{ height: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <StatusDot on={currents.length > 0} />
            <Typography variant='h5' sx={{ flex: 1, fontWeight: 800, letterSpacing: '-0.02em' }}>
              {house.name}
            </Typography>
            <Pill label={modeLabel} accent={accent.main} />
            <ChevronRightIcon sx={{ color: 'text.secondary' }} />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
            <Typography sx={{ fontSize: { xs: '4.6rem', sm: '5.4rem' }, fontWeight: 850, lineHeight: 0.95, letterSpacing: '-0.04em' }}>
              {heroTemp === null ? '--°' : `${Math.round(heroTemp)}°`}
            </Typography>
            <Typography variant='body1' sx={{ color: 'text.secondary', pb: 1.25, fontWeight: 550 }}>
              {zoneLine}
            </Typography>
          </Box>

          <Grid container spacing={1.5} sx={{ mt: 'auto' }}>
            {house.id === 'seattle' ? (
              <>
                <Grid item xs={6}>
                  <CameraTile house={house} accent={accent.main} />
                </Grid>
                <Grid item xs={6}>
                  <EvTile accent={accent.main} />
                </Grid>
                <Grid item xs={6}>
                  <StatTile
                    icon={<MovieIcon sx={{ fontSize: 19 }} />}
                    label='Basement'
                    value={<MediaPlayerSummary entityId='media_player.epson_5050ub' label='Projector' />}
                    sub={<MediaPlayerSummary entityId='media_player.rx_v6a_bf8066' label='Receiver' />}
                    accent={accent.main}
                  />
                </Grid>
                <Grid item xs={6}>
                  <SensorTile
                    icon={<DeviceThermostatIcon sx={{ fontSize: 19 }} />}
                    label='Outdoor'
                    entityId={TRANE_OUTDOOR_TEMP}
                    accent={accent.main}
                  />
                </Grid>
              </>
            ) : (
              <>
                <Grid item xs={6}>
                  <SensorTile icon={<BoltIcon sx={{ fontSize: 19 }} />} label='Power now' entityId={SENSE.power} accent={accent.main} />
                </Grid>
                <Grid item xs={6}>
                  <SensorTile
                    icon={<SolarPowerIcon sx={{ fontSize: 19 }} />}
                    label='Solar'
                    entityId={SENSE.production}
                    accent={accent.main}
                  />
                </Grid>
                <Grid item xs={6}>
                  <SensorTile
                    icon={<ShowChartIcon sx={{ fontSize: 19 }} />}
                    label='Today'
                    entityId={SENSE.dailyEnergy}
                    digits={1}
                    accent={accent.main}
                  />
                </Grid>
                <Grid item xs={6}>
                  <SensorTile
                    icon={<HotTubIcon sx={{ fontSize: 19 }} />}
                    label='Hot tub'
                    entityId={SENSE.hotTubPower}
                    accent={accent.main}
                  />
                </Grid>
              </>
            )}
          </Grid>
        </Stack>
      </DashboardCard>
    </Box>
  );
}

export default function HousesPage() {
  return (
    <Layout title='Houses' subtitle='Seattle and Suncadia at a glance'>
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {HOUSES.map(house => (
          <Grid item xs={12} md={6} key={house.id}>
            <HouseHero house={house} />
          </Grid>
        ))}
      </Grid>
    </Layout>
  );
}
