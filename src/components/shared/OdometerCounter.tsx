import { Box, Typography } from '@mui/material';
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

const MIN_INTEGER_DIGITS = 6;
const DECIMAL_DIGITS = 2;
const DIGIT_HEIGHT_EM = 1.35;

const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  '5min': 'últimos 5 min',
  '15min': 'últimos 15 min',
  '30min': 'últimos 30 min',
  '1h': 'última 1 hora',
  '6h': 'últimas 6 horas',
  '24h': 'últimas 24 horas',
  '7d': 'últimos 7 dias',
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

const splitDigits = (value: number): { negative: boolean; integer: string[]; decimal: string[] } => {
  const negative = value < 0;
  const [intPart, decPart] = Math.abs(value).toFixed(DECIMAL_DIGITS).split('.');
  return {
    negative,
    integer: intPart.padStart(MIN_INTEGER_DIGITS, '0').split(''),
    decimal: (decPart ?? '').split(''),
  };
};

interface RollingDigitProps {
  digit: string;
  variant: 'integer' | 'decimal';
  fontSize: number;
}

const RollingDigit: React.FC<RollingDigitProps> = ({ digit, variant, fontSize }) => {
  const n = Number(digit);
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        height: `${DIGIT_HEIGHT_EM}em`,
        width: '0.95em',
        fontSize: `${fontSize}px`,
        borderRadius: '3px',
        bgcolor: variant === 'integer' ? '#1b1f24' : '#b71c1c',
        color: '#ffffff',
        boxShadow: 'inset 0 6px 6px -4px rgba(0,0,0,0.6), inset 0 -6px 6px -4px rgba(0,0,0,0.6)',
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(-${n * DIGIT_HEIGHT_EM}em)`,
          transition: 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {Array.from({ length: 10 }, (_, d) => (
          <Box
            key={d}
            component="span"
            sx={{
              height: `${DIGIT_HEIGHT_EM}em`,
              lineHeight: `${DIGIT_HEIGHT_EM}em`,
              textAlign: 'center',
              fontFamily: '"Roboto Mono", "Consolas", monospace',
              fontWeight: 700,
            }}
          >
            {d}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

const OdometerCounter: React.FC<OdometerCounterProps> = ({
  value,
  unidade,
  metricaNome,
  periodDelta,
  timeRange,
  lastReadingAt,
  size = 'compact',
}) => {
  const { negative, integer, decimal } = splitDigits(value);
  const totalDigits = integer.length + decimal.length;
  const isLarge = size === 'large';

  // Card compacto tem ~180px úteis: reduz a fonte quando o totalizador passa de 8 dígitos
  const baseFontSize = isLarge ? 64 : 15;
  const fontSize = totalDigits <= 8
    ? baseFontSize
    : Math.max(baseFontSize * 0.55, baseFontSize * (8 / totalDigits));
  const gap = isLarge ? '6px' : '2px';

  const lastReading = formatLastReading(lastReadingAt);
  const periodLabel = timeRange ? TIME_RANGE_LABELS[timeRange] : null;
  const deltaText = periodDelta != null ? `+${numberFormatter.format(periodDelta)} ${unidade}` : '—';

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isLarge ? 3 : 1,
      }}
    >
      <Typography
        sx={{
          fontWeight: 600,
          color: '#00204a',
          fontSize: isLarge ? '1.4rem' : '0.75rem',
          textAlign: 'center',
        }}
      >
        {metricaNome} ({unidade})
      </Typography>

      <Box
        aria-label={`${numberFormatter.format(value)} ${unidade}`}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap,
          p: isLarge ? 1.5 : 0.5,
          borderRadius: isLarge ? 2 : 1,
          bgcolor: '#e9edf1',
          border: '1px solid #c7ced6',
        }}
      >
        {negative && (
          <Typography sx={{ fontSize: `${fontSize}px`, fontWeight: 700, color: '#1b1f24' }}>-</Typography>
        )}
        {integer.map((digit, i) => (
          <RollingDigit key={`i-${integer.length - i}`} digit={digit} variant="integer" fontSize={fontSize} />
        ))}
        <Box
          sx={{
            width: isLarge ? 8 : 3,
            height: isLarge ? 8 : 3,
            borderRadius: '50%',
            bgcolor: '#1b1f24',
            alignSelf: 'flex-end',
            mb: isLarge ? 1 : 0.25,
            flexShrink: 0,
          }}
        />
        {decimal.map((digit, i) => (
          <RollingDigit key={`d-${i}`} digit={digit} variant="decimal" fontSize={fontSize} />
        ))}
        <Typography
          sx={{
            ml: isLarge ? 1.5 : 0.5,
            fontWeight: 700,
            color: '#00204a',
            fontSize: isLarge ? '1.6rem' : '0.75rem',
            flexShrink: 0,
          }}
        >
          {unidade}
        </Typography>
      </Box>

      <Box sx={{ textAlign: 'center' }}>
        <Typography
          variant="body2"
          sx={{ color: '#00204a', fontWeight: 500, fontSize: isLarge ? '1.1rem' : '0.72rem' }}
        >
          Consumo{periodLabel ? ` (${periodLabel})` : ''}:{' '}
          <span style={{ color: '#1FB6D5', fontWeight: 700 }}>{deltaText}</span>
        </Typography>
        {lastReading && (
          <Typography
            variant="body2"
            sx={{ color: '#666', fontSize: isLarge ? '0.95rem' : '0.68rem', mt: 0.25 }}
          >
            Última leitura: {lastReading}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default OdometerCounter;
