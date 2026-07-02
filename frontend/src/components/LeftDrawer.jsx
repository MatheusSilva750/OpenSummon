import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import ButtonGroup from '@mui/material/ButtonGroup';

import ExploreIcon from '@mui/icons-material/Explore';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';

export default function LeftDrawer({ drawerWidth, settings, isPulling, pullProgress, updateSettings, pullModel, saveSession, saving, clearChat }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', borderRight: '1px solid rgba(139, 92, 246, 0.25)', bgcolor: 'rgba(11, 7, 30, 0.85)' }}>
      <Stack direction="column" sx={{ height: '100%', width: drawerWidth }}>
        <Box sx={{ p: 3, borderBottom: '1px solid rgba(139, 92, 246, 0.25)', display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography className="fairy-floating">👁️</Typography>
          <Box>
            <Typography variant="h6" color="secondary" sx={{ textShadow: '0 0 10px rgba(255, 215, 0, 0.3)', fontWeight: 'bold' }}>
              Grimório Oculto
            </Typography>
            <Typography variant="caption" color="primary.light" sx={{ letterSpacing: 2, textTransform: 'uppercase' }}>
              Ocultismo Prático
            </Typography>
          </Box>
        </Box>

        <Stack spacing={4} sx={{ p: 3, flex: 1, overflowY: 'auto' }}>
          <Box>
            <Typography variant="overline" color="primary.light" fontWeight={600}>Grau Iniciático</Typography>
            <ButtonGroup fullWidth sx={{ mt: 1, bgcolor: 'rgba(0,0,0,0.4)', borderRadius: 1 }}>
              <Button
                startIcon={<ExploreIcon />}
                variant={settings.userRole === 'iniciado' ? 'contained' : 'outlined'}
                color="primary"
                onClick={() => updateSettings({ userRole: 'iniciado' })}
                sx={{ border: 'none' }}
              >
                Neófito
              </Button>
              <Button
                startIcon={<MenuBookIcon />}
                variant={settings.userRole === 'mago' ? 'contained' : 'outlined'}
                color="error"
                onClick={() => updateSettings({ userRole: 'mago' })}
                sx={{ border: 'none' }}
              >
                Magus
              </Button>
            </ButtonGroup>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
              {settings.userRole === 'mago' ? '✦ Entidades te tratarão como um mestre do Oculto.' : '✦ Entidades te guiarão pelos mistérios.'}
            </Typography>
          </Box>

          <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)' }} />

          <Stack spacing={2}>
            <Button
              variant="outlined"
              color="info"
              startIcon={<CloudDownloadIcon />}
              onClick={pullModel}
              disabled={isPulling}
              fullWidth
            >
              {isPulling ? 'Evocando Plano Astral...' : 'Evocar Modelo (Gemma 2B)'}
            </Button>
            
            {isPulling && (
              <Box sx={{ bgcolor: 'rgba(0,0,0,0.4)', p: 1, borderRadius: 1, border: '1px solid rgba(33, 150, 243, 0.3)', textAlign: 'center' }}>
                <Typography variant="caption" color="info.main">{pullProgress.status}</Typography>
                <Box sx={{ width: '100%', bgcolor: 'rgba(33, 150, 243, 0.1)', height: 4, borderRadius: 2, mt: 1, overflow: 'hidden' }}>
                  <Box sx={{ width: `${Math.max(5, (pullProgress.completed / Math.max(pullProgress.total, 1)) * 100)}%`, bgcolor: 'info.main', height: '100%', boxShadow: '0 0 8px #2196f3', transition: 'width 0.3s' }} />
                </Box>
              </Box>
            )}

            <Button
              variant="contained"
              color="secondary"
              startIcon={<SaveIcon />}
              onClick={saveSession}
              disabled={saving}
              fullWidth
            >
              {saving ? 'Selando Triângulo...' : 'Selar Triângulo de Sessão'}
            </Button>

            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={clearChat}
              fullWidth
            >
              Dissipar Manifestação (Limpar)
            </Button>
          </Stack>
        </Stack>

        <Box sx={{ p: 2, borderTop: '1px solid rgba(139, 92, 246, 0.1)', bgcolor: 'rgba(0,0,0,0.3)', textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main', boxShadow: '0 0 5px #10b981' }} />
            Tomo de Cristal Ativo
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Círculo Docker © 2026
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
