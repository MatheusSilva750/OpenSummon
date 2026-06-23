import React, { useEffect, useState, useRef } from 'react';
import { useChatStore } from './store';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// MUI Imports
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';
import Badge from '@mui/material/Badge';
import ButtonGroup from '@mui/material/ButtonGroup';

// MUI Icons
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SendIcon from '@mui/icons-material/Send';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ExploreIcon from '@mui/icons-material/Explore';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import AddIcon from '@mui/icons-material/Add';
import DoNotDisturbAltIcon from '@mui/icons-material/DoNotDisturbAlt';
import CreateIcon from '@mui/icons-material/Create';
import WarningIcon from '@mui/icons-material/Warning';
import PsychologyIcon from '@mui/icons-material/Psychology';

// Custom MUI Theme
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#8b5cf6', // Purple
      light: '#c084fc',
      dark: '#6d28d9',
    },
    secondary: {
      main: '#ffd700', // Gold
      light: '#fde047',
      dark: '#ca8a04',
    },
    background: {
      default: 'transparent', // Let CSS handle the gradient
      paper: 'rgba(19, 14, 46, 0.7)', // Glassmorphism base
    },
    error: {
      main: '#ef4444',
    },
    success: {
      main: '#10b981',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontFamily: '"Cinzel Decorative", Georgia, serif' },
    h2: { fontFamily: '"Cinzel Decorative", Georgia, serif' },
    h3: { fontFamily: '"Cinzel Decorative", Georgia, serif' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(139, 92, 246, 0.25)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: 'rgba(13, 9, 33, 0.8)',
            '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.25)' },
            '&:hover fieldset': { borderColor: '#8b5cf6' },
            '&.Mui-focused fieldset': { borderColor: '#ffd700' },
          },
        },
      },
    },
  },
});

const drawerWidth = 320;

export default function App() {
  const {
    messages, settings, entities, activeEntityId,
    loading, saving, toast, isPulling, pullProgress,
    fetchSession, fetchEntities, saveSession, updateSettings,
    sendMessage, clearChat, pullModel, summonEntity,
    updateEntity, banishEntity, invokeToTriangle, showToast
  } = useChatStore();

  const [input, setInput] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const [selectedEntityId, setSelectedEntityId] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', archetype: '', contract: '' });

  // Floating particles generator
  const [sparks] = useState(() => Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 10}s`,
    animationDuration: `${6 + Math.random() * 10}s`,
    width: `${2 + Math.random() * 6}px`
  })));

  useEffect(() => {
    fetchSession().then(() => fetchEntities());
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (activeEntityId && !selectedEntityId && !isCreatingNew) {
      setSelectedEntityId(activeEntityId);
    }
  }, [activeEntityId, entities]);

  useEffect(() => {
    if (selectedEntityId) {
      const e = entities.find(e => e.id === selectedEntityId);
      if (e) setEditForm({ name: e.name, archetype: e.archetype, contract: e.contract });
    }
  }, [selectedEntityId, entities]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input);
    setInput('');
  };

  const handleCreateNew = () => {
    setIsCreatingNew(true);
    setSelectedEntityId(null);
    setEditForm({ name: '', archetype: '', contract: '# Nova Entidade\n\nDescreva suas regras...' });
  };

  const handleSaveEntity = async () => {
    if (isCreatingNew) {
      const created = await summonEntity(editForm);
      if (created) {
        setIsCreatingNew(false);
        setSelectedEntityId(created.id);
      }
    } else if (selectedEntityId) {
      await updateEntity(selectedEntityId, editForm);
    }
  };

  const activeEntity = entities.find(e => e.id === activeEntityId);

  // Left Drawer Content (Settings)
  const leftDrawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'col', height: '100%', borderRight: '1px solid rgba(139, 92, 246, 0.25)', bgcolor: 'rgba(11, 7, 30, 0.85)' }}>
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
          {/* User Role */}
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

          {/* Global Actions */}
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

  // Right Drawer Content (Entity Grimoire)
  const rightDrawerContent = (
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

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      {/* Background Sparkles */}
      <div className="sparkle-bg">
        {sparks.map(spark => (
          <div key={spark.id} className="sparkle" style={{ left: spark.left, animationDelay: spark.animationDelay, animationDuration: spark.animationDuration, width: spark.width, height: spark.width }} />
        ))}
      </div>

      <Box sx={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
        
        {/* Left Nav */}
        <Box sx={{ display: { xs: 'none', lg: 'block' }, width: drawerWidth, flexShrink: 0 }}>
          {leftDrawerContent}
        </Box>

        {/* Center Chat */}
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', position: 'relative', background: 'radial-gradient(circle at 50% 20%, rgba(139, 92, 246, 0.15) 0%, transparent 70%)' }}>
          
          <Paper elevation={0} sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 0, borderBottom: '1px solid rgba(139, 92, 246, 0.25)', bgcolor: 'rgba(11, 7, 30, 0.4)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Badge variant="dot" color={activeEntityId ? 'warning' : 'default'} sx={{ '& .MuiBadge-badge': { boxShadow: activeEntityId ? '0 0 8px #eab308' : 'none' } }}>
                <PsychologyIcon sx={{ color: activeEntityId ? 'secondary.main' : 'text.secondary', fontSize: 28 }} />
              </Badge>
              <Box>
                <Typography variant="subtitle2" color="secondary.light" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 'bold' }}>
                  {activeEntity ? `O Triângulo manifesta: ${activeEntity.name}` : 'O Triângulo está vazio'}
                  {activeEntity && <AutoAwesomeIcon sx={{ fontSize: 16 }} />}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {activeEntity ? `Arquétipo: ${activeEntity.archetype}` : 'Invoque uma entidade no Grimório'}
                </Typography>
              </Box>
            </Box>
            <Button sx={{ display: { xs: 'flex', lg: 'none' } }} variant="outlined" size="small" onClick={() => setMobileOpen(!mobileOpen)}>
              <MenuBookIcon sx={{ mr: 1, fontSize: 18 }} /> Grimório
            </Button>
          </Paper>

          {/* Messages */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {messages.map((msg, index) => (
              <Box key={index} sx={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                <Typography variant="caption" sx={{ color: msg.role === 'user' ? 'text.secondary' : 'secondary.main', mb: 0.5, display: 'block', px: 1 }}>
                  {msg.role === 'user' ? 'Você (Mortal)' : (activeEntity ? activeEntity.name : 'Voz do Vazio')}
                  {msg.timestamp && <span style={{ marginLeft: 6, opacity: 0.5 }}>{msg.timestamp}</span>}
                </Typography>
                <Paper sx={{
                  p: 2, borderRadius: 2,
                  bgcolor: msg.role === 'user' ? 'rgba(79, 70, 229, 0.15)' : 'rgba(13, 9, 33, 0.6)',
                  border: '1px solid',
                  borderColor: msg.role === 'user' ? 'rgba(99, 102, 241, 0.4)' : 'rgba(139, 92, 246, 0.25)',
                  borderBottomRightRadius: msg.role === 'user' ? 2 : 8,
                  borderBottomLeftRadius: msg.role === 'assistant' ? 2 : 8,
                  boxShadow: msg.role === 'user' ? '0 4px 12px rgba(79, 70, 229, 0.15)' : '0 4px 16px rgba(139, 92, 246, 0.12)',
                  color: 'text.primary',
                  '& p': { mb: 1, '&:last-child': { mb: 0 } },
                  '& code': { bgcolor: 'rgba(0,0,0,0.5)', color: 'info.light', p: 0.5, borderRadius: 1, fontFamily: 'monospace' },
                  '& pre': { bgcolor: 'rgba(0,0,0,0.4)', color: 'secondary.light', p: 2, borderRadius: 1, overflowX: 'auto', borderLeft: '2px solid', borderColor: 'secondary.main' }
                }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                </Paper>
              </Box>
            ))}

            {loading && (
              <Box className="conjuring-container">
                <Box className="loader-sparkles">
                  <Box className="loader-dot" />
                  <Box className="loader-dot" />
                  <Box className="loader-dot" />
                </Box>
                <Typography variant="caption">As chamas revelam uma resposta...</Typography>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          {/* Input Area */}
          <Paper component="form" onSubmit={handleSend} elevation={3} sx={{ p: 2, display: 'flex', gap: 2, borderRadius: 0, borderTop: '1px solid rgba(139, 92, 246, 0.25)', bgcolor: 'rgba(11, 7, 30, 0.6)' }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder={!activeEntityId ? "Nenhuma entidade no triângulo..." : "Entoe seu chamado para o centro do triângulo..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading || !activeEntityId}
              InputProps={{
                sx: { borderRadius: 2 }
              }}
            />
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              disabled={loading || !input.trim() || !activeEntityId}
              endIcon={<SendIcon />}
              sx={{ px: 4, borderRadius: 2 }}
            >
              Sussurrar
            </Button>
          </Paper>
        </Box>

        {/* Right Nav (Desktop) */}
        <Box sx={{ display: { xs: 'none', lg: 'block' }, width: 380, flexShrink: 0 }}>
          {rightDrawerContent}
        </Box>

        {/* Mobile Nav (Right) */}
        <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)}>
          {rightDrawerContent}
        </Drawer>
      </Box>

      {/* Toast */}
      <Snackbar open={!!toast} autoHideDuration={4000} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="success" icon={<AutoAwesomeIcon />} sx={{ bgcolor: 'rgba(13, 9, 33, 0.95)', color: '#fff', border: '1px solid', borderColor: 'secondary.main', boxShadow: '0 0 20px rgba(255, 215, 0, 0.3)' }}>
          {toast}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}
