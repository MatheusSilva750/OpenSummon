import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function MessageBubble({ msg, activeEntity }) {
  return (
    <Box sx={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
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
        '& img': { maxWidth: '100%', height: 'auto', borderRadius: '8px', display: 'block', my: 1, boxShadow: '0 4px 12px rgba(0,0,0,0.5)' },
        '& code': { bgcolor: 'rgba(0,0,0,0.5)', color: 'info.light', p: 0.5, borderRadius: 1, fontFamily: 'monospace' },
        '& pre': { bgcolor: 'rgba(0,0,0,0.4)', color: 'secondary.light', p: 2, borderRadius: 1, overflowX: 'auto', borderLeft: '2px solid', borderColor: 'secondary.main' }
      }}>
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          urlTransform={value => value}
        >
          {msg.content}
        </ReactMarkdown>
      </Paper>
    </Box>
  );
}
