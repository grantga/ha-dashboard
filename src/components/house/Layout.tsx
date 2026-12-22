import { Box, Stack, Typography, alpha } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import ApartmentIcon from '@mui/icons-material/Apartment';
import CabinIcon from '@mui/icons-material/Cabin';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from '../ThemeToggle';

const NAV = [
  { to: '/', label: 'Houses', icon: HomeIcon, match: (path: string) => path === '/' },
  { to: '/seattle', label: 'Seattle', icon: ApartmentIcon, match: (path: string) => path.startsWith('/seattle') },
  { to: '/suncadia', label: 'Suncadia', icon: CabinIcon, match: (path: string) => path.startsWith('/suncadia') },
];

interface LayoutProps {
  title: string;
  subtitle?: string;
  /** Rendered inside the header block, under the subtitle (e.g. status banner). */
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export default function Layout({ title, subtitle, headerExtra, children }: LayoutProps) {
  const { pathname } = useLocation();

  return (
    <Box
      sx={theme => ({
        minHeight: '100dvh',
        backgroundImage: `radial-gradient(900px 480px at 15% -10%, ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.14 : 0.1)}, transparent 60%), radial-gradient(800px 420px at 90% -10%, ${alpha(theme.palette.secondary.main, theme.palette.mode === 'dark' ? 0.1 : 0.08)}, transparent 60%)`,
        backgroundRepeat: 'no-repeat',
      })}
    >
      <Box
        component='header'
        sx={theme => ({
          position: 'sticky',
          top: 0,
          zIndex: theme.zIndex.appBar,
          backdropFilter: 'blur(18px) saturate(1.4)',
          WebkitBackdropFilter: 'blur(18px) saturate(1.4)',
          backgroundColor: alpha(theme.palette.background.default, 0.72),
          borderBottom: `1px solid ${theme.palette.divider}`,
          pt: 'env(safe-area-inset-top)',
        })}
      >
        <Box
          sx={{
            maxWidth: 1100,
            mx: 'auto',
            px: { xs: 2, sm: 3 },
            py: 1.25,
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1, sm: 2 },
          }}
        >
          <Typography
            component={Link}
            to='/'
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              fontSize: '1.05rem',
              whiteSpace: 'nowrap',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            Gardner Homes
          </Typography>
          <Box
            component='nav'
            aria-label='Houses'
            sx={theme => ({
              display: 'flex',
              flex: 1,
              maxWidth: 460,
              mx: { xs: 0, sm: 'auto' },
              p: '4px',
              gap: '4px',
              borderRadius: 999,
              backgroundColor: alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.08 : 0.06),
              border: `1px solid ${theme.palette.divider}`,
            })}
          >
            {NAV.map(item => {
              const active = item.match(pathname);
              const Icon = item.icon;
              return (
                <Box
                  key={item.to}
                  component={Link}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  sx={theme => ({
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 0.75,
                    minHeight: 40,
                    px: 1,
                    borderRadius: 999,
                    textDecoration: 'none',
                    fontSize: '0.92rem',
                    fontWeight: active ? 700 : 550,
                    color: active ? theme.palette.primary.contrastText : theme.palette.text.secondary,
                    backgroundColor: active ? theme.palette.primary.main : 'transparent',
                    boxShadow: active ? `0 4px 14px ${alpha(theme.palette.primary.main, 0.35)}` : 'none',
                    transition: 'background-color 0.18s ease, color 0.18s ease',
                    '&:hover': {
                      color: active ? theme.palette.primary.contrastText : theme.palette.text.primary,
                    },
                  })}
                >
                  <Icon sx={{ fontSize: 19 }} />
                  {item.label}
                </Box>
              );
            })}
          </Box>
          <ThemeToggle />
        </Box>
      </Box>

      <Box
        component='main'
        sx={{
          maxWidth: 1100,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          pt: { xs: 2.5, sm: 3.5 },
          pb: 'calc(40px + env(safe-area-inset-bottom))',
        }}
      >
        <Stack spacing={0.75} sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
          <Typography variant='h4' sx={{ fontSize: { xs: '1.9rem', sm: '2.35rem' }, lineHeight: 1.1 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant='body1' sx={{ color: 'text.secondary' }}>
              {subtitle}
            </Typography>
          )}
          {headerExtra && <Box sx={{ pt: 1 }}>{headerExtra}</Box>}
        </Stack>
        {children}
      </Box>
    </Box>
  );
}
