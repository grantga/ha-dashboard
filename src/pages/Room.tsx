import { Grid, Stack, Typography } from '@mui/material';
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
      <Stack spacing={2}>
        <Typography variant='body2'>
          <Link to='/seattle' style={{ color: 'inherit' }}>
            ← Back to Seattle
          </Link>
        </Typography>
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
