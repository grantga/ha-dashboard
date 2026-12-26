import { Dialog, DialogTitle, DialogContent, Box, IconButton, type Theme } from '@mui/material';
import type { DeviceType } from './DevicePickerModal';
import { useEntity, type EntityName } from '@hakit/core';
import HomeIcon from '@mui/icons-material/Home';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowBackIcon2 from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import usePressAndHold from '../hooks/usePressAndHold';

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect?: (device: DeviceType) => void;
  device: DeviceType;
};

export default function RokuRemoteModal({ open, onClose, device }: Props) {
  const ROKU_ENTITIES: Record<string, { remote: EntityName; media: EntityName }> = {
    roku1: {
      remote: 'remote.roku_basement_1' as EntityName,
      media: 'media_player.roku_basement_1' as EntityName,
    },
    roku2: {
      remote: 'remote.roku_basement_2' as EntityName,
      media: 'media_player.roku_basement_2' as EntityName,
    },
    movie_room_4k: {
      remote: 'remote.movie_room_4k' as EntityName,
      media: 'media_player.movie_room_4k' as EntityName,
    },
  };

  const selected = ROKU_ENTITIES[device as keyof typeof ROKU_ENTITIES] || ROKU_ENTITIES.roku1;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rokuRemote = useEntity(selected.remote as any, { returnNullIfNotFound: true }) as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rokuMediaPlayer = useEntity(selected.media as any, { returnNullIfNotFound: true }) as any;

  const sendRokuCommand = (value: string) => () => {
    rokuRemote.service.sendCommand({
      serviceData: { device: rokuRemote.entity_id, command: value, num_repeats: 1, delay_secs: 0, hold_secs: 0 },
    });
  };

  const sendRokuLaunchApp = (command: string) => () => {
    rokuMediaPlayer.service.selectSource({ serviceData: { source: command } });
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
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='xs'
      fullWidth
      PaperProps={{
        sx: (theme: Theme) => ({
          background: theme.palette.custom.modalBackground,
          backdropFilter: 'blur(20px)',
          borderRadius: 3,
          border: `1px solid ${theme.palette.custom.modalBorder}`,
          boxShadow: theme.palette.custom.modalShadow,
        }),
      }}
    >
      <DialogTitle
        sx={(theme: Theme) => ({
          color: theme.palette.mode === 'dark' ? 'white' : 'text.primary',
          fontSize: '1.5rem',
          fontWeight: 700,
          borderBottom: `1px solid ${theme.palette.custom.modalBorder}`,
          pb: 2,
          textAlign: 'center',
        })}
      >
        Roku Remote
      </DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            py: 3,
          }}
        >
          {/* Top row: Home and Back */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <IconButton
              disableRipple
              onClick={sendRokuCommand('home')}
              sx={(theme: Theme) => ({
                width: 56,
                height: 56,
                background: theme.palette.custom.buttonBackground,
                border: `2px solid ${theme.palette.custom.buttonBorder}`,
                color: theme.palette.custom.iconColor,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  background: theme.palette.custom.buttonBackgroundHover,
                  border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                  color: theme.palette.custom.iconColorHover,
                  transform: 'scale(1.05)',
                },
                '&:active': {
                  transform: 'scale(0.95)',
                },
                '&:focus, &:focus-visible, &.Mui-focusVisible': {
                  outline: 'none',
                  background: theme.palette.custom.buttonBackground,
                  border: `2px solid ${theme.palette.custom.buttonBorder}`,
                },
              })}
            >
              <HomeIcon />
            </IconButton>
            <IconButton
              disableRipple
              onClick={sendRokuCommand('back')}
              sx={(theme: Theme) => ({
                width: 56,
                height: 56,
                background: theme.palette.custom.buttonBackground,
                border: `2px solid ${theme.palette.custom.buttonBorder}`,
                color: theme.palette.custom.iconColor,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  background: theme.palette.custom.buttonBackgroundHover,
                  border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                  color: theme.palette.custom.iconColorHover,
                  transform: 'scale(1.05)',
                },
                '&:active': {
                  transform: 'scale(0.95)',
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
          </Box>

          {/* D-pad with OK in center */}
          <Box
            sx={{
              position: 'relative',
              width: 220,
              height: 220,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Up */}
            <IconButton
              disableRipple
              {...holdUp}
              style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
              sx={(theme: Theme) => ({
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 56,
                height: 56,
                background: theme.palette.custom.buttonBackground,
                border: `2px solid ${theme.palette.custom.buttonBorder}`,
                color: theme.palette.custom.iconColor,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  background: theme.palette.custom.buttonBackgroundHover,
                  border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                  color: theme.palette.custom.iconColorHover,
                  transform: 'translateX(-50%) scale(1.05)',
                },
                '&:active': {
                  transform: 'translateX(-50%) scale(0.95)',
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

            {/* Left */}
            <IconButton
              disableRipple
              {...holdLeft}
              style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
              sx={(theme: Theme) => ({
                position: 'absolute',
                left: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 56,
                height: 56,
                background: theme.palette.custom.buttonBackground,
                border: `2px solid ${theme.palette.custom.buttonBorder}`,
                color: theme.palette.custom.iconColor,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  background: theme.palette.custom.buttonBackgroundHover,
                  border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                  color: theme.palette.custom.iconColorHover,
                  transform: 'translateY(-50%) scale(1.05)',
                },
                '&:active': {
                  transform: 'translateY(-50%) scale(0.95)',
                },
                '&:focus, &:focus-visible, &.Mui-focusVisible': {
                  outline: 'none',
                  background: theme.palette.custom.buttonBackground,
                  border: `2px solid ${theme.palette.custom.buttonBorder}`,
                },
              })}
            >
              <ArrowBackIcon2 />
            </IconButton>

            {/* OK button in center */}
            <IconButton
              disableRipple
              onClick={sendRokuCommand('select')}
              sx={(theme: Theme) => ({
                width: 64,
                height: 64,
                background: theme.palette.custom.cardBackgroundGradient,
                border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                color: theme.palette.custom.iconColorHover,
                fontSize: '0.875rem',
                fontWeight: 700,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  background: theme.palette.custom.cardBackgroundGradientHover,
                  border: `2px solid ${theme.palette.primary.main}`,
                  color: theme.palette.primary.light,
                  transform: 'scale(1.05)',
                  boxShadow: theme.palette.custom.shadowPrimary,
                },
                '&:active': {
                  transform: 'scale(0.95)',
                },
                '&:focus, &:focus-visible, &.Mui-focusVisible': {
                  outline: 'none',
                  background: theme.palette.custom.cardBackgroundGradient,
                  border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                },
              })}
            >
              OK
            </IconButton>

            {/* Right */}
            <IconButton
              disableRipple
              {...holdRight}
              style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
              sx={(theme: Theme) => ({
                position: 'absolute',
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 56,
                height: 56,
                background: theme.palette.custom.buttonBackground,
                border: `2px solid ${theme.palette.custom.buttonBorder}`,
                color: theme.palette.custom.iconColor,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  background: theme.palette.custom.buttonBackgroundHover,
                  border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                  color: theme.palette.custom.iconColorHover,
                  transform: 'translateY(-50%) scale(1.05)',
                },
                '&:active': {
                  transform: 'translateY(-50%) scale(0.95)',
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

            {/* Down */}
            <IconButton
              disableRipple
              {...holdDown}
              style={{ touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
              sx={(theme: Theme) => ({
                position: 'absolute',
                bottom: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 56,
                height: 56,
                background: theme.palette.custom.buttonBackground,
                border: `2px solid ${theme.palette.custom.buttonBorder}`,
                color: theme.palette.custom.iconColor,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  background: theme.palette.custom.buttonBackgroundHover,
                  border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
                  color: theme.palette.custom.iconColorHover,
                  transform: 'translateX(-50%) scale(1.05)',
                },
                '&:active': {
                  transform: 'translateX(-50%) scale(0.95)',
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
          </Box>

          {/* 2x2 App Launch Grid */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, 1fr)',
                sm: 'repeat(4, 96px)',
              },
              gap: 1.5,
              width: '100%',
              maxWidth: 400,
              justifyContent: 'center',
              alignItems: 'center',
              m: 2,
            }}
          >
            <IconButton onClick={sendRokuLaunchApp('ESPN')} sx={getSendCommandButtonStyle()}>
              ESPN
            </IconButton>
            <IconButton onClick={sendRokuLaunchApp('Xfinity Stream')} sx={getSendCommandButtonStyle()}>
              Xfinity
            </IconButton>
            <IconButton onClick={sendRokuLaunchApp('Disney Plus')} sx={getSendCommandButtonStyle()}>
              Disney+
            </IconButton>
            <IconButton onClick={sendRokuLaunchApp('Netflix')} sx={getSendCommandButtonStyle()}>
              Netflix
            </IconButton>
            <IconButton onClick={sendRokuLaunchApp('FOX Sports')} sx={getSendCommandButtonStyle()}>
              FOX Sports
            </IconButton>
            <IconButton onClick={sendRokuLaunchApp('Prime Video')} sx={getSendCommandButtonStyle()}>
              Prime Video
            </IconButton>
            <IconButton onClick={sendRokuLaunchApp('YouTube TV')} sx={getSendCommandButtonStyle()}>
              YouTube TV
            </IconButton>
            <IconButton onClick={sendRokuLaunchApp('Apple TV')} sx={getSendCommandButtonStyle()}>
              Apple TV
            </IconButton>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );

  function getSendCommandButtonStyle() {
    return (theme: Theme) => ({
      width: '100%',
      minWidth: { xs: 'auto', sm: 96 },
      height: 48,
      background: theme.palette.custom.buttonBackground,
      border: `2px solid ${theme.palette.custom.buttonBorder}`,
      color: theme.palette.custom.iconColor,
      fontSize: '1rem',
      fontWeight: 600,
      borderRadius: 8,
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        background: theme.palette.custom.buttonBackgroundHover,
        border: `2px solid ${theme.palette.custom.buttonBorderHover}`,
        color: theme.palette.custom.iconColorHover,
        transform: 'scale(1.05)',
      },
      '&:active': {
        transform: 'scale(0.95)',
      },
    });
  }
}
