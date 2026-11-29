import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import MoreVertRounded from '@mui/icons-material/MoreVertRounded';
import TuneRounded from '@mui/icons-material/TuneRounded';
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded';
import FileDownloadRounded from '@mui/icons-material/FileDownloadRounded';
import FileUploadRounded from '@mui/icons-material/FileUploadRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import WatchfaceView from './WatchfaceView';
import { cityName, offsetLabel, shortTime } from '../lib/time';

export default function Gallery({ store, now, aspect, onClose, onOpen, onCustomize, onNew, onDelete, onExport, onImport }) {
  const { faces, activeId, duplicateFace, moveFace } = store;
  const [menu, setMenu] = useState(null); // { el, id }
  const [moreEl, setMoreEl] = useState(null);
  const menuIndex = menu ? faces.findIndex((f) => f.id === menu.id) : -1;
  const portrait = aspect < 1;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Stack
        direction="row"
       
        spacing={1}
        sx={{ alignItems: 'center', px: { xs: 1, sm: 2 }, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
      >
        <Tooltip title="Back to clock">
          <IconButton onClick={onClose} aria-label="Back to clock">
            <ArrowBackRounded />
          </IconButton>
        </Tooltip>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
            Watchfaces
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {faces.length} {faces.length === 1 ? 'watchface' : 'watchfaces'}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddRounded />} onClick={onNew}>
          New
        </Button>
        <Tooltip title="Import & export">
          <IconButton onClick={(e) => setMoreEl(e.currentTarget)} aria-label="Import and export">
            <MoreVertRounded />
          </IconButton>
        </Tooltip>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            maxWidth: 1400,
            mx: 'auto',
            display: 'grid',
            gap: { xs: 2, sm: 2.5 },
            gridTemplateColumns: portrait
              ? 'repeat(auto-fill, minmax(150px, 1fr))'
              : 'repeat(auto-fill, minmax(280px, 1fr))',
          }}
        >
          {faces.map((face) => {
            const active = face.id === activeId;
            return (
              <Card
                key={face.id}
                variant="outlined"
                sx={(t) => ({
                  bgcolor: 'background.paper',
                  borderColor: active ? 'primary.main' : 'divider',
                  boxShadow: active ? `0 0 0 1px ${t.palette.primary.main}` : 'none',
                })}
              >
                <CardActionArea onClick={() => onOpen(face.id)} aria-label={`Open ${face.name}`}>
                  <WatchfaceView face={face} now={now} sx={{ width: '100%', aspectRatio: String(aspect) }} />
                </CardActionArea>
                <Stack direction="row" sx={{ alignItems: 'center', pl: 1.75, pr: 0.5, py: 1 }} spacing={1}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Typography variant="subtitle2" noWrap>
                        {face.name}
                      </Typography>
                      {active && !portrait && <Chip label="Showing" size="small" color="primary" variant="outlined" sx={{ height: 20, fontSize: 11 }} />}
                    </Stack>
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                      {cityName(face.timeZone)} · {offsetLabel(face.timeZone, now)}
                      {!portrait && ` · ${shortTime(now, face.timeZone)}`}
                    </Typography>
                  </Box>
                  <IconButton onClick={(e) => setMenu({ el: e.currentTarget, id: face.id })} aria-label={`Options for ${face.name}`}>
                    <MoreVertRounded fontSize="small" />
                  </IconButton>
                </Stack>
              </Card>
            );
          })}

          <ButtonBase
            onClick={onNew}
            sx={(t) => ({
              borderRadius: `${t.shape.borderRadius}px`,
              border: `1.5px dashed ${alpha(t.palette.common.white, 0.18)}`,
              minHeight: 140,
              flexDirection: 'column',
              gap: 1,
              color: 'text.secondary',
              transition: 'all .2s',
              '&:hover': { borderColor: t.palette.primary.main, color: t.palette.primary.main, bgcolor: alpha(t.palette.primary.main, 0.04) },
            })}
          >
            <AddRounded fontSize="large" />
            <Typography variant="subtitle2">New watchface</Typography>
          </ButtonBase>
        </Box>
      </Box>

      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem onClick={() => (setMenu(null), onCustomize(menu.id))}>
          <ListItemIcon>
            <TuneRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Customize</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => (setMenu(null), duplicateFace(menu.id))}>
          <ListItemIcon>
            <ContentCopyRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Duplicate</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => (setMenu(null), onExport([menu.id]))}>
          <ListItemIcon>
            <FileDownloadRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Export as JSON</ListItemText>
        </MenuItem>
        <MenuItem disabled={menuIndex <= 0} onClick={() => moveFace(menu.id, -1)}>
          <ListItemIcon>
            <ChevronLeftRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Move earlier</ListItemText>
        </MenuItem>
        <MenuItem disabled={menuIndex < 0 || menuIndex >= faces.length - 1} onClick={() => moveFace(menu.id, 1)}>
          <ListItemIcon>
            <ChevronRightRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Move later</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem
          disabled={faces.length <= 1}
          onClick={() => (setMenu(null), onDelete(menu.id))}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteOutlineRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={moreEl}
        open={!!moreEl}
        onClose={() => setMoreEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => (setMoreEl(null), onImport())}>
          <ListItemIcon>
            <FileUploadRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Import from JSON" secondary="Adds to your collection" />
        </MenuItem>
        <MenuItem onClick={() => (setMoreEl(null), onExport(faces.map((f) => f.id)))}>
          <ListItemIcon>
            <FileDownloadRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Export all as JSON" secondary={`${faces.length} ${faces.length === 1 ? 'watchface' : 'watchfaces'}`} />
        </MenuItem>
      </Menu>
    </Box>
  );
}
