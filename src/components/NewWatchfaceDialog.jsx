import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import TimezonePicker from './TimezonePicker';
import { cityName } from '../lib/time';

export default function NewWatchfaceDialog({ open, onClose, onCreate }) {
  const [timeZone, setTimeZone] = useState('local');
  const [name, setName] = useState('');
  const [style, setStyle] = useState('default');

  useEffect(() => {
    if (open) {
      setTimeZone('local');
      setName('');
      setStyle('default');
    }
  }, [open]);

  const submit = (e) => {
    e?.preventDefault();
    onCreate({ timeZone, name: name.trim() || cityName(timeZone), copyStyle: style === 'copy' });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" slotProps={{ paper: { component: 'form', onSubmit: submit } }}>
      <DialogTitle>New watchface</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <TimezonePicker value={timeZone} onChange={setTimeZone} />
          <TextField
            label="Name"
            placeholder={cityName(timeZone)}
            value={name}
            onChange={(e) => setName(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 40 }, inputLabel: { shrink: true } }}
          />
          <div>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              Starting style
            </Typography>
            <ToggleButtonGroup exclusive fullWidth size="small" value={style} onChange={(_, v) => v && setStyle(v)}>
              <ToggleButton value="default">Default</ToggleButton>
              <ToggleButton value="copy">Copy current</ToggleButton>
            </ToggleButtonGroup>
          </div>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button type="submit" variant="contained">
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
}
