import { Box, Grid, Stack, Typography, alpha } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link, Navigate, useParams } from 'react-router-dom';
import Layout from '../components/house/Layout';
import { MediaPlayerCard } from '../components/house/Cards';
import { SEATTLE } from '../config/houses';

export default function RoomPage() {
  const { roomId } = useParams();
  const room = SEATTLE.rooms.find(r => r.id === roomId && !r.basement);
  if (!room) return <Navigate to='/seattle' replace />;

  return (
    <Layout title={room.name} subtitle='Seattle'>
      <Stack spacing={2.5}>
        <Box
          component={Link}
          to='/seattle'
          sx={theme => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            alignSelf: 'flex-start',
            minHeight: 44,
            px: 1.75,
            borderRadius: 999,
            textDecoration: 'none',
            color: theme.palette.text.primary,
            fontWeight: 650,
            fontSize: '0.92rem',
            backgroundColor: alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.07 : 0.05),
            border: `1px solid ${theme.palette.divider}`,
            '&:hover': { borderColor: theme.palette.primary.main },
          })}
        >
          <ArrowBackIcon sx={{ fontSize: 19 }} />
          <Typography variant='body2' sx={{ fontWeight: 650 }}>
            Back to Seattle
          </Typography>
        </Box>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {room.mediaPlayerIds.map(entityId => (
            <Grid item xs={12} md={room.mediaPlayerIds.length > 1 ? 6 : 8} key={entityId}>
              <MediaPlayerCard entityId={entityId} />
            </Grid>
          ))}
        </Grid>
      </Stack>
    </Layout>
  );
}
