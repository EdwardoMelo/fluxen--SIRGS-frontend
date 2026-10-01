import { Box, Typography, Divider } from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import type { TimeRange } from '../../types/Chart';

interface OdometerCounterProps {
  value: number;
  unidade: string;
  metricaNome: string;
  periodDelta?: number | null;
  timeRange?: TimeRange;
  lastReadingAt?: string | null;
  size?: 'compact' | 'large';
}

const NAVY = '#00204a';
const CYAN = '#1FB6D5';
const MUTED = '#6b7280';

const DECIMAL_DIGITS = 2;

const TIME_RANGE_SHORT_LABELS: Record<TimeRange, string> = {
  '5min': '5 min',
  '15min': '15 min',
  '30min': '30 min',
  '1h': '1h',
  '6h': '6h',
  '24h': '24h',
  '7d': '7 dias',
};

const numberFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: DECIMAL_DIGITS,
  maximumFractionDigits: DECIMAL_DIGITS,
});

/** "YYYY-MM-DD HH:mm:ss" (horário local já convertido no backend) -> "dd/mm/aaaa hh:mm" */
const formatLastReading = (raw?: string | null): string | null => {
  if (!raw) return null;
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!match) return raw;
  const [, year, month, day, hour, minute] = match;
  return `${day}/${month}/${year} ${hour}:${minute}`;
};

/** Ícone de ondas (vazão), no estilo do card de referência */
const WaveIcon: React.FC<{ size: number }> = ({ size }) => (
  <Box
    component="svg"
    viewBox="0 0 32 28"
    sx={{ width: size, height: size * 0.875, display: 'block', flexShrink: 0 }}
    aria-hidden
  >
    <path
      d="M2 8c3-3 6-3 9 0s6 3 9 0 6-3 9 0"
      fill="none"
      stroke={CYAN}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M2 14c3-3 6-3 9 0s6 3 9 0 6-3 9 0"
      fill="none"
      stroke={CYAN}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M2 20c3-3 6-3 9 0s6 3 9 0 6-3 9 0"
      fill="none"
      stroke={CYAN}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </Box>
);

const OdometerCounter: React.FC<OdometerCounterProps> = ({
  value,
  unidade,
  metricaNome,
  periodDelta,
  timeRange,
  lastReadingAt,
  size = 'compact',
}) => {
  const isLarge = size === 'large';
  const lastReading = formatLastReading(lastReadingAt);
  const periodLabel = timeRange ? TIME_RANGE_SHORT_LABELS[timeRange] : null;
  const hasDelta = periodDelta != null;
  const formattedValue = numberFormatter.format(value);

  // Fonte do valor: encolhe se o número for muito longo (totalizador grande)
  const digitCount = formattedValue.replace(/[^\d]/g, '').length;
  const valueFontSize = isLarge
    ? digitCount > 8 ? '2.4rem' : '3.2rem'
    : digitCount > 8 ? '0.95rem' : digitCount > 6 ? '1.15rem' : '1.35rem';

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isLarge ? 2 : 0.75,
        px: isLarge ? 2 : 0.25,
      }}
    >
      <Typography
        sx={{
          color: MUTED,
          fontSize: isLarge ? '1rem' : '0.7rem',
          fontWeight: 500,
          textAlign: 'center',
          lineHeight: 1.3,
          px: 0.5,
        }}
      >
        {metricaNome} ({unidade})
      </Typography>

      <Box
        aria-label={`${formattedValue} ${unidade}`}
        sx={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          maxWidth: isLarge ? 480 : '100%',
          bgcolor: 'rgba(31, 182, 213, 0.08)',
          borderRadius: isLarge ? 3 : 2,
          px: isLarge ? 2.5 : 1,
          py: isLarge ? 2 : 1,
          gap: isLarge ? 2 : 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <WaveIcon size={isLarge ? 40 : 22} />
        </Box>

        <Divider
          orientation="vertical"
          flexItem
          sx={{ borderColor: 'rgba(0, 0, 0, 0.12)', my: isLarge ? 0.5 : 0.25 }}
        />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 0.5,
            flex: 1,
            minWidth: 0,
            justifyContent: 'center',
          }}
        >
          <Typography
            component="span"
            sx={{
              fontWeight: 700,
              color: NAVY,
              fontSize: valueFontSize,
              lineHeight: 1.1,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '-0.02em',
            }}
          >
            {formattedValue}
          </Typography>
          <Typography
            component="span"
            sx={{
              fontWeight: 500,
              color: MUTED,
              fontSize: isLarge ? '1.1rem' : '0.7rem',
              lineHeight: 1.2,
              flexShrink: 0,
            }}
          >
            {unidade}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: isLarge ? 0.75 : 0.35 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.4,
            color: hasDelta ? CYAN : MUTED,
          }}
        >
          {hasDelta && (
            <TrendingUpRoundedIcon sx={{ fontSize: isLarge ? '1.1rem' : '0.8rem' }} />
          )}
          <Typography
            component="span"
            sx={{ fontSize: isLarge ? '0.95rem' : '0.68rem', fontWeight: 600, color: 'inherit', lineHeight: 1.3 }}
          >
            {hasDelta ? `+${numberFormatter.format(periodDelta)} ${unidade}` : 'Sem consumo'}
            {periodLabel && (
              <Box component="span" sx={{ fontWeight: 400, color: MUTED }}>
                {` · ${periodLabel}`}
              </Box>
            )}
          </Typography>
        </Box>

        {lastReading && (
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, color: MUTED }}>
            <AccessTimeRoundedIcon sx={{ fontSize: isLarge ? '0.95rem' : '0.72rem' }} />
            <Typography component="span" sx={{ fontSize: isLarge ? '0.85rem' : '0.64rem', color: 'inherit' }}>
              {lastReading}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default OdometerCounter;
