import { Box, Card, CardContent, IconButton, Typography, type Theme } from '@mui/material';
import { useEntity, type EntityName } from '@hakit/core';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HomeIcon from '@mui/icons-material/Home';
import BackIcon from '@mui/icons-material/ArrowBack';
import AppLaunchCard from './AppLaunchCard';
import usePressAndHold from '../hooks/usePressAndHold';

export default function MovieMode() {
  const ROKU_ENTITIES: Record<string, { remote: EntityName; media: EntityName }> = {
    movie_room_4k: {
      remote: 'remote.movie_room_4k' as EntityName,
      media: 'media_player.movie_room_4k' as EntityName,
    },
  };

  const selected = ROKU_ENTITIES.movie_room_4k;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rokuRemote = useEntity(selected.remote as any, { returnNullIfNotFound: true }) as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rokuMedia = useEntity(selected.media as any, { returnNullIfNotFound: true }) as any;

  // Get app icon from Home Assistant media player entity_picture
  let appIcon = rokuMedia?.attributes?.entity_picture;

  // If the entity_picture is a relative URL, prepend the HA URL
  if (appIcon && appIcon.startsWith('/')) {
    appIcon = `${import.meta.env.VITE_HA_URL}${appIcon}`;
  }

  const sendRokuCommand = (value: string) => () => {
    rokuRemote.service.sendCommand({
      serviceData: { device: rokuRemote.entity_id, command: value, num_repeats: 1, delay_secs: 0, hold_secs: 0 },
    });
  };

  const sendRokuLaunchApp = (command: string) => () => {
    rokuMedia.service.selectSource({ serviceData: { source: command } });
  };

  const holdUp = usePressAndHold(() => {
    sendRokuCommand('up')();
  });
  const holdDown = usePressAndHold(() => {
    sendRokuCommand('down')();
  });
  const holdLeft = usePressAndHold(() => {
    sendRokuCommand('left')();
  });
  const holdRight = usePressAndHold(() => {
    sendRokuCommand('right')();
  });

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        width: '100%',
        height: '100%',
      }}
    >
      {/* Remote and App Icon Card */}
      <Card sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            flex: 1,
            overflow: 'hidden',
            padding: 0,
            '&:last-child': { paddingBottom: 0 },
          }}
        >
          {/* Left side - D-Pad Remote (50%) */}
          <Box
            sx={{
              width: '50%',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            {/* D-Pad Remote using flexbox layout */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: { xs: 160, sm: 200, md: 240 }, m: { xs: 2, sm: 3 } }}>
              {/* Row 1: Home, Up, Back */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <IconButton
                  disableRipple
                  onClick={sendRokuCommand('home')}
                  sx={(theme: Theme) => ({
                    width: { xs: 40, sm: 48, md: 56 },
                    height: { xs: 40, sm: 48, md: 56 },
                    background: theme.palette.custom.buttonBackground,
                    border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    color: theme.palette.custom.iconColor,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      background: theme.palette.custom.buttonBackgroundHover,
                      borderColor: 'primary.main',
                      transform: 'scale(1.1)',
                      boxShadow: theme.palette.custom.shadowPrimaryHover,
                    },
                    '&:focus, &:focus-visible, &.Mui-focusVisible': {
                      outline: 'none',
                      background: theme.palette.custom.buttonBackground,
                      border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    },
                  })}
                >
                  <HomeIcon sx={{ fontSize: '1.25rem' }} />
                </IconButton>

                <IconButton
                  disableRipple
                  {...holdUp}
                  style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                  sx={(theme: Theme) => ({
                    width: { xs: 44, sm: 56, md: 64 },
                    height: { xs: 44, sm: 56, md: 64 },
                    background: theme.palette.custom.buttonBackground,
                    border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    color: theme.palette.custom.iconColor,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      background: theme.palette.custom.buttonBackgroundHover,
                      borderColor: 'primary.main',
                      transform: 'scale(1.1)',
                      boxShadow: theme.palette.custom.shadowPrimaryHover,
                    },
                    '&:focus, &:focus-visible, &.Mui-focusVisible': {
                      outline: 'none',
                      background: theme.palette.custom.buttonBackground,
                      border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    },
                  })}
                >
                  <ArrowUpwardIcon />
                </IconButton>

                <IconButton
                  disableRipple
                  onClick={sendRokuCommand('back')}
                  sx={(theme: Theme) => ({
                    width: { xs: 40, sm: 48, md: 56 },
                    height: { xs: 40, sm: 48, md: 56 },
                    background: theme.palette.custom.buttonBackground,
                    border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    color: theme.palette.custom.iconColor,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      background: theme.palette.custom.buttonBackgroundHover,
                      borderColor: 'primary.main',
                      transform: 'scale(1.1)',
                      boxShadow: theme.palette.custom.shadowPrimaryHover,
                    },
                    '&:focus, &:focus-visible, &.Mui-focusVisible': {
                      outline: 'none',
                      background: theme.palette.custom.buttonBackground,
                      border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    },
                  })}
                >
                  <BackIcon sx={{ fontSize: '1.25rem' }} />
                </IconButton>
              </Box>

              {/* Row 2: Left, OK, Right */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <IconButton
                  disableRipple
                  {...holdLeft}
                  style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                  sx={(theme: Theme) => ({
                    width: { xs: 44, sm: 56, md: 64 },
                    height: { xs: 44, sm: 56, md: 64 },
                    background: theme.palette.custom.buttonBackground,
                    border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    color: theme.palette.custom.iconColor,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      background: theme.palette.custom.buttonBackgroundHover,
                      borderColor: 'primary.main',
                      transform: 'scale(1.1)',
                      boxShadow: theme.palette.custom.shadowPrimaryHover,
                    },
                    '&:focus, &:focus-visible, &.Mui-focusVisible': {
                      outline: 'none',
                      background: theme.palette.custom.buttonBackground,
                      border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    },
                  })}
                >
                  <ArrowBackIcon />
                </IconButton>

                <IconButton
                  disableRipple
                  onClick={sendRokuCommand('select')}
                  sx={(theme: Theme) => ({
                    width: { xs: 52, sm: 64, md: 72 },
                    height: { xs: 52, sm: 64, md: 72 },
                    background: theme.palette.custom.cardBackgroundGradient,
                    border: `2px solid ${theme.palette.primary.main}`,
                    color: 'white',
                    fontSize: '1rem',
                    fontWeight: 800,
                    backdropFilter: 'blur(12px)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'scale(1.1)',
                      boxShadow: theme.palette.custom.shadowPrimaryHover,
                      filter: 'brightness(1.2)',
                    },
                    '&:focus, &:focus-visible, &.Mui-focusVisible': {
                      outline: 'none',
                      background: theme.palette.custom.cardBackgroundGradient,
                      border: `2px solid ${theme.palette.primary.main}`,
                    },
                  })}
                >
                  OK
                </IconButton>

                <IconButton
                  disableRipple
                  {...holdRight}
                  style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                  sx={(theme: Theme) => ({
                    width: { xs: 44, sm: 56, md: 64 },
                    height: { xs: 44, sm: 56, md: 64 },
                    background: theme.palette.custom.buttonBackground,
                    border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    color: theme.palette.custom.iconColor,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      background: theme.palette.custom.buttonBackgroundHover,
                      borderColor: 'primary.main',
                      transform: 'scale(1.1)',
                      boxShadow: theme.palette.custom.shadowPrimaryHover,
                    },
                    '&:focus, &:focus-visible, &.Mui-focusVisible': {
                      outline: 'none',
                      background: theme.palette.custom.buttonBackground,
                      border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    },
                  })}
                >
                  <ArrowForwardIcon />
                </IconButton>
              </Box>

              {/* Row 3: Empty, Down, Remote button */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ width: { xs: 40, sm: 48, md: 56 } }} />

                <IconButton
                  disableRipple
                  {...holdDown}
                  style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
                  sx={(theme: Theme) => ({
                    width: { xs: 44, sm: 56, md: 64 },
                    height: { xs: 44, sm: 56, md: 64 },
                    background: theme.palette.custom.buttonBackground,
                    border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    color: theme.palette.custom.iconColor,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      background: theme.palette.custom.buttonBackgroundHover,
                      borderColor: 'primary.main',
                      transform: 'scale(1.1)',
                      boxShadow: theme.palette.custom.shadowPrimaryHover,
                    },
                    '&:focus, &:focus-visible, &.Mui-focusVisible': {
                      outline: 'none',
                      background: theme.palette.custom.buttonBackground,
                      border: `2px solid ${theme.palette.custom.buttonBorder}`,
                    },
                  })}
                >
                  <ArrowDownwardIcon />
                </IconButton>

                <Box sx={{ width: { xs: 40, sm: 48, md: 56 } }} />
              </Box>
            </Box>
          </Box>

          {/* Right side - App Icon (50%) */}
          <Box
            sx={{
              width: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {appIcon ? (
              <Box
                component='img'
                src={appIcon}
                alt='Current App'
                sx={{
                  maxWidth: '100%',
                  objectFit: 'contain',
                  borderRadius: 2,
                }}
              />
            ) : (
              <Typography variant='body2' sx={{ color: 'text.disabled', userSelect: 'none' }}>
                No app playing
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Bottom section - App Launch Icons */}
      <AppLaunchCard onLaunchApp={app => sendRokuLaunchApp(app)()} />
    </Box>
  );
}
