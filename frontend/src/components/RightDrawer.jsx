import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';

import MenuBookIcon from '@mui/icons-material/MenuBook';
import AddIcon from '@mui/icons-material/Add';
import DoNotDisturbAltIcon from '@mui/icons-material/DoNotDisturbAlt';
import CreateIcon from '@mui/icons-material/Create';
import WarningIcon from '@mui/icons-material/Warning';

export default function RightDrawer({ 
  entities, activeEntityId, selectedEntityId, isCreatingNew, editForm, 
  setIsCreatingNew, setSelectedEntityId, setEditForm, handleCreateNew, 
  handleSaveEntity, invokeToTriangle, banishEntity 
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: { xs: '100%', md: 380 }, borderLeft: '1px solid rgba(139, 92, 246, 0.25)', bgcolor: 'rgba(11, 7, 30, 0.85)' }}>
      <Box sx={{ p: 3, borderBottom: '1px solid rgba(139, 92, 246, 0.25)', display: 'flex', alignItems: 'center', gap: 2 }}>
        <MenuBookIcon color="secondary" />
        <Typography variant="h6" color="secondary">Entidades</Typography>
      </Box>

      <Box sx={{ p: 2, maxHeight: '35%', overflowY: 'auto', borderBottom: '1px solid rgba(139, 92, 246, 0.2)' }}>
        <Stack spacing={1}>
          {entities.map(e => (
            <Paper
              key={e.id}
              onClick={() => { setIsCreatingNew(false); setSelectedEntityId(e.id); }}
              sx={{
                p: 1.5, cursor: 'pointer',
                bgcolor: selectedEntityId === e.id ? 'rgba(139, 92, 246, 0.3)' : 'rgba(0,0,0,0.3)',
                borderColor: selectedEntityId === e.id ? 'primary.main' : 'transparent',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" fontWeight="bold" color={selectedEntityId === e.id ? 'primary.light' : 'text.primary'}>{e.name}</Typography>
                {activeEntityId === e.id && <WarningIcon sx={{ fontSize: 16, color: 'secondary.main' }} />}
              </Box>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{e.archetype}</Typography>
            </Paper>
          ))}
          <Button
            variant={isCreatingNew ? "contained" : "outlined"}
            color="secondary"
            startIcon={<AddIcon />}
            onClick={handleCreateNew}
            sx={{ borderStyle: 'dashed', mt: 1 }}
          >
            Nova Invocação
          </Button>
        </Stack>
      </Box>

      <Box sx={{ flex: 1, p: 2, overflowY: 'auto' }}>
        {(isCreatingNew || selectedEntityId) ? (
          <Stack spacing={2} sx={{ height: '100%' }}>
            <Typography variant="subtitle2" color="secondary.light" sx={{ borderBottom: '1px solid rgba(255, 215, 0, 0.2)', pb: 1 }}>
              {isCreatingNew ? 'Rito de Nova Entidade' : 'Detalhes da Entidade'}
            </Typography>
            
            <TextField
              label="Nome Místico"
              variant="outlined"
              size="small"
              value={editForm.name}
              onChange={e => setEditForm({...editForm, name: e.target.value})}
            />
            <TextField
              label="Arquétipo"
              variant="outlined"
              size="small"
              value={editForm.archetype}
              onChange={e => setEditForm({...editForm, archetype: e.target.value})}
            />
            <TextField
              label="Contrato de Manifestação (Prompt)"
              variant="outlined"
              multiline
              rows={8}
              value={editForm.contract}
              onChange={e => setEditForm({...editForm, contract: e.target.value})}
              sx={{ flex: 1, '& .MuiInputBase-root': { height: '100%', alignItems: 'flex-start' } }}
            />
            
            <Stack spacing={1} sx={{ mt: 2 }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<CreateIcon />}
                onClick={handleSaveEntity}
                disabled={!editForm.name || !editForm.contract}
              >
                {isCreatingNew ? 'Conjurar ao Panteão' : 'Reescrever Runas (Salvar)'}
              </Button>
              
              {!isCreatingNew && selectedEntityId && (
                <Stack direction="row" spacing={1} sx={{ pt: 2, borderTop: '1px solid rgba(139, 92, 246, 0.3)' }}>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<WarningIcon />}
                    onClick={() => invokeToTriangle(selectedEntityId)}
                    disabled={activeEntityId === selectedEntityId}
                    sx={{ flex: 1, fontSize: '0.7rem' }}
                  >
                    Invocar ao Triângulo
                  </Button>
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<DoNotDisturbAltIcon />}
                    onClick={() => banishEntity(selectedEntityId)}
                    sx={{ flex: 1, fontSize: '0.7rem' }}
                  >
                    Banir
                  </Button>
                </Stack>
              )}
            </Stack>
          </Stack>
        ) : (
          <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" fontStyle="italic">
              Selecione uma entidade do panteão acima ou conjure uma nova para ler suas páginas.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
