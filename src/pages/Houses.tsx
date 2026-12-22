import { Box, Grid, Stack, Typography } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Link } from 'react-router-dom';
import Layout from '../components/house/Layout';
import DashboardCard from '../components/DashboardCard';
import { CameraHealth, MediaPlayerSummary, SensorText, ThermostatSummary } from '../components/house/Cards';
import { CHARGEPOINT, HOUSES, SENSE, type HouseConfig } from '../config/houses';

function HouseCard({ house }: { house: HouseConfig }) {
  return (
    <Box component={Link} to={house.path} sx={{ display: 'block', height: '100%', textDecoration: 'none', color: 'inherit' }}>
      <DashboardCard contentPadding={{ xs: 2.5, sm: 3 }} sx={{ height: '100%', '&:hover': { borderColor: 'primary.main' } }}>
        <Stack spacing={1.5}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant='h5' sx={{ flex: 1, fontWeight: 700 }}>
              {house.name}
            </Typography>
            <ChevronRightIcon sx={{ color: 'text.secondary' }} />
          </Box>
          <Stack spacing={0.5}>
            {house.thermostats.map(thermostat => (
              <Typography key={thermostat.id} variant='body1'>
                <ThermostatSummary config={thermostat} />
              </Typography>
            ))}
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              <CameraHealth cameras={house.cameras} />
            </Typography>
            {house.id === 'seattle' ? (
              <>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  Basement: <MediaPlayerSummary entityId='media_player.epson_5050ub' label='Projector' /> ·{' '}
                  <MediaPlayerSummary entityId='media_player.rx_v6a_bf8066' label='Receiver' />
                </Typography>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  EV charger: <SensorText entityId={CHARGEPOINT.state} /> · cable <SensorText entityId={CHARGEPOINT.cable} />
                </Typography>
              </>
            ) : (
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                Power now: <SensorText entityId={SENSE.power} /> W · solar <SensorText entityId={SENSE.production} /> W · today{' '}
                <SensorText entityId={SENSE.dailyEnergy} /> kWh
              </Typography>
            )}
          </Stack>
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
            <HouseCard house={house} />
          </Grid>
        ))}
      </Grid>
    </Layout>
  );
}
