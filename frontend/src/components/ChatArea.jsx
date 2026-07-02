import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MessageBubble from './MessageBubble';

export default function ChatArea({ messages, loading, activeEntity, messagesEndRef }) {
  return (
    <Box sx={{ flex: 1, overflowY: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {messages.map((msg, index) => (
        <MessageBubble key={index} msg={msg} activeEntity={activeEntity} />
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
  );
}
