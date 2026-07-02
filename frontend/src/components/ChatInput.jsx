import React from 'react';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import SendIcon from '@mui/icons-material/Send';

export default function ChatInput({ input, setInput, handleSend, loading, activeEntityId }) {
  return (
    <Paper component="form" onSubmit={handleSend} elevation={3} sx={{ p: 2, display: 'flex', gap: 2, borderRadius: 0, borderTop: '1px solid rgba(139, 92, 246, 0.25)', bgcolor: 'rgba(11, 7, 30, 0.6)' }}>
      <TextField
        fullWidth
        variant="outlined"
        placeholder={!activeEntityId ? "Nenhuma entidade no triângulo..." : "Fale com a entidade ou peça para ela conjurar uma visão..."}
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
  );
}
