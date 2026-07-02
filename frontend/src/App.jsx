import React, { useEffect, useState, useRef } from 'react';
import { useChatStore } from './store';

// MUI Imports
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Badge from '@mui/material/Badge';

// MUI Icons
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PsychologyIcon from '@mui/icons-material/Psychology';

// Custom Components
import LeftDrawer from './components/LeftDrawer';
import RightDrawer from './components/RightDrawer';
import ChatArea from './components/ChatArea';
import ChatInput from './components/ChatInput';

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
          <LeftDrawer 
            drawerWidth={drawerWidth}
            settings={settings}
            isPulling={isPulling}
            pullProgress={pullProgress}
            updateSettings={updateSettings}
            pullModel={pullModel}
            saveSession={saveSession}
            saving={saving}
            clearChat={clearChat}
          />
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
          <ChatArea 
            messages={messages} 
            loading={loading} 
            activeEntity={activeEntity} 
            messagesEndRef={messagesEndRef} 
          />

          {/* Input Area */}
          <ChatInput 
            input={input}
            setInput={setInput}
            handleSend={handleSend}
            loading={loading}
            activeEntityId={activeEntityId}
          />
        </Box>

        {/* Right Nav (Desktop) */}
        <Box sx={{ display: { xs: 'none', lg: 'block' }, width: 380, flexShrink: 0 }}>
          <RightDrawer 
            entities={entities}
            activeEntityId={activeEntityId}
            selectedEntityId={selectedEntityId}
            isCreatingNew={isCreatingNew}
            editForm={editForm}
            setIsCreatingNew={setIsCreatingNew}
            setSelectedEntityId={setSelectedEntityId}
            setEditForm={setEditForm}
            handleCreateNew={handleCreateNew}
            handleSaveEntity={handleSaveEntity}
            invokeToTriangle={invokeToTriangle}
            banishEntity={banishEntity}
          />
        </Box>

        {/* Mobile Nav (Right) */}
        <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)}>
          <RightDrawer 
            entities={entities}
            activeEntityId={activeEntityId}
            selectedEntityId={selectedEntityId}
            isCreatingNew={isCreatingNew}
            editForm={editForm}
            setIsCreatingNew={setIsCreatingNew}
            setSelectedEntityId={setSelectedEntityId}
            setEditForm={setEditForm}
            handleCreateNew={handleCreateNew}
            handleSaveEntity={handleSaveEntity}
            invokeToTriangle={invokeToTriangle}
            banishEntity={banishEntity}
          />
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
