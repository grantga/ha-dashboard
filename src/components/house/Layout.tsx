import { Box, Stack, Typography } from '@mui/material';
import { Link, NavLink } from 'react-router-dom';
import ThemeToggle from '../ThemeToggle';

const navLinkStyle = ({ isActive }: { isActive: boolean }): React.CSSProperties => ({
  color: 'inherit',
  textDecoration: 'none',
  fontWeight: isActive ? 700 : 500,
  opacity: isActive ? 1 : 0.65,
  padding: '6px 10px',
  borderRadius: 999,
});

export default function Layout({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        pt: 'calc(16px + env(safe-area-inset-top))',
        pb: 'calc(32px + env(safe-area-inset-bottom))',
        pl: 'calc(16px + env(safe-area-inset-left))',
        pr: 'calc(16px + env(safe-area-inset-right))',
      }}
    >
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Typography
            component={Link}
            to='/'
            variant='h6'
            sx={{ color: 'inherit', textDecoration: 'none', fontWeight: 800, letterSpacing: '-0.02em', mr: 1 }}
          >
            Gardner Homes
          </Typography>
          <Box component='nav' sx={{ display: 'flex', gap: 0.5, flex: 1 }}>
            <NavLink to='/' end style={navLinkStyle}>
              Houses
            </NavLink>
            <NavLink to='/seattle' style={navLinkStyle}>
              Seattle
            </NavLink>
            <NavLink to='/suncadia' style={navLinkStyle}>
              Suncadia
            </NavLink>
          </Box>
          <ThemeToggle />
        </Box>
        <Stack spacing={0.5} sx={{ mb: 3 }}>
          <Typography variant='h4'>{title}</Typography>
          {subtitle && (
            <Typography variant='body1' sx={{ color: 'text.secondary' }}>
              {subtitle}
            </Typography>
          )}
        </Stack>
        {children}
      </Box>
    </Box>
  );
}
