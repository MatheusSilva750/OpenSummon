import { create } from 'zustand'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const useChatStore = create((set, get) => ({
  messages: [],
  settings: {
    userRole: 'iniciado'
  },
  entities: [],
  activeEntityId: null,
  loading: false,
  saving: false,
  toast: null,
  isPulling: false,
  pullProgress: { status: '', completed: 0, total: 100 },

  showToast: (message) => {
    set({ toast: message });
    setTimeout(() => {
      set({ toast: null });
    }, 4000);
  },

  // Fetch initial session state from MongoDB
  fetchSession: async () => {
    try {
      const response = await fetch(`${API_BASE}/api/session`);
      if (!response.ok) throw new Error('Falha ao sintonizar o tomo.');
      const data = await response.json();
      
      if (data.settings) {
        set({ settings: data.settings });
      }
      if (data.messages) {
        set({ messages: data.messages });
      }
      if (data.activeEntityId) {
        set({ activeEntityId: data.activeEntityId });
      }
      // Verificamos se há algum download de modelo em andamento no backend
      get().checkActivePull();
    } catch (error) {
      console.error('Error fetching session:', error);
      get().showToast('🔮 Erro ao invocar registros passados.');
    }
  },

  // Grimório: Fetch all entities
  fetchEntities: async () => {
    try {
      const response = await fetch(`${API_BASE}/api/entities`);
      if (!response.ok) throw new Error('Falha ao ler o Grimório.');
      const data = await response.json();
      set({ entities: data });
    } catch (error) {
      console.error('Error fetching entities:', error);
      get().showToast('📖 As páginas do Grimório estão seladas.');
    }
  },

  // Grimório: Summon a new entity
  summonEntity: async (entityData) => {
    try {
      const response = await fetch(`${API_BASE}/api/entities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entityData)
      });
      if (!response.ok) throw new Error('Falha ao conjurar entidade.');
      const newEntity = await response.json();
      set((state) => ({ entities: [...state.entities, newEntity] }));
      get().showToast('✨ Nova entidade se manifestou no Panteão!');
      return newEntity;
    } catch (error) {
      console.error('Error summoning entity:', error);
      get().showToast('❌ O ritual de conjuração falhou.');
      throw error;
    }
  },

  // Grimório: Update an entity
  updateEntity: async (id, entityData) => {
    try {
      const response = await fetch(`${API_BASE}/api/entities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entityData)
      });
      if (!response.ok) throw new Error('Falha ao reescrever as runas.');
      const updatedEntity = await response.json();
      set((state) => ({
        entities: state.entities.map(e => e.id === id ? updatedEntity : e)
      }));
      get().showToast('📜 As runas da entidade foram reescritas!');
    } catch (error) {
      console.error('Error updating entity:', error);
      get().showToast('❌ Falha ao tentar modificar a essência.');
    }
  },

  // Grimório: Banish an entity
  banishEntity: async (id) => {
    try {
      const response = await fetch(`${API_BASE}/api/entities/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Falha no banimento.');
      set((state) => ({
        entities: state.entities.filter(e => e.id !== id)
      }));
      get().showToast('🌪️ A entidade foi banida para o Vazio.');
      
      // If the active entity was banished, switch to another
      if (get().activeEntityId === id) {
        const remaining = get().entities;
        if (remaining.length > 0) {
          get().invokeToTriangle(remaining[0].id);
        } else {
          set({ activeEntityId: null });
        }
      }
    } catch (error) {
      console.error('Error banishing entity:', error);
      get().showToast('❌ As correntes rúnicas não puderam ser quebradas.');
    }
  },

  // Invocar para o Triângulo (Define a entidade ativa e limpa o chat)
  invokeToTriangle: (id) => {
    set({ activeEntityId: id });
    get().showToast('🔺 Invocando o Triângulo...');
    // Limpa o histórico de conversa com a entidade anterior
    get().clearChat();
  },

  // Save everything to MongoDB (Single Save action)
  saveSession: async () => {
    set({ saving: true });
    try {
      const response = await fetch(`${API_BASE}/api/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: get().messages,
          settings: get().settings,
          activeEntityId: get().activeEntityId
        })
      });
      if (!response.ok) throw new Error('Erro ao selar no banco de dados.');
      
      get().showToast('✨ O Triângulo foi selado no Tomo de Cristal!');
    } catch (error) {
      console.error('Error saving session:', error);
      get().showToast('❌ O selamento falhou!');
    } finally {
      set({ saving: false });
    }
  },

  // Update Settings locally
  updateSettings: (newSettings) => {
    set((state) => ({
      settings: { ...state.settings, ...newSettings }
    }));
  },

  // Send a message and invoke the LLM
  sendMessage: async (text) => {
    if (!text.trim()) return;

    if (!get().activeEntityId) {
      get().showToast('⚠️ O Triângulo está vazio. Invoque uma entidade primeiro.');
      return;
    }

    const userMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const assistantMessage = {
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const messagesToSend = [...get().messages, userMessage];
    
    // Update messages local state with user message and empty assistant message
    set({ messages: [...messagesToSend, assistantMessage], loading: true });

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messagesToSend,
          settings: get().settings,
          activeEntityId: get().activeEntityId
        })
      });

      if (!response.ok) throw new Error('As proteções mágicas falharam.');
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      
      let assistantContent = '';
      let buffer = '';
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        let updated = false;
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            if (data.error) {
              assistantContent += `\n\n*${data.error}*`;
              updated = true;
            } else if (data.message && data.message.content) {
              assistantContent += data.message.content;
              updated = true;
            }
          } catch (e) {
            console.error("Parse erro na linha:", line);
          }
        }
        
        if (updated) {
          set((state) => {
            const newMsgs = [...state.messages];
            newMsgs[newMsgs.length - 1] = { ...newMsgs[newMsgs.length - 1], content: assistantContent };
            return { messages: newMsgs };
          });
        }
      }
      
      // Auto-save the state to MongoDB after the exchange
      fetch(`${API_BASE}/api/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: get().messages,
          settings: get().settings,
          activeEntityId: get().activeEntityId
        })
      }).catch(err => console.error("Auto-save failed", err));

    } catch (error) {
      console.error('Error sending message:', error);
      set((state) => {
        const newMsgs = [...state.messages];
        newMsgs[newMsgs.length - 1] = { 
          ...newMsgs[newMsgs.length - 1], 
          content: newMsgs[newMsgs.length - 1].content + '\n\n*A entidade se contorce...* O canal de invocação foi quebrado! (Erro de comunicação com o servidor)'
        };
        return { messages: newMsgs };
      });
    } finally {
      set({ loading: false });
    }
  },

  // Clear Chat History
  clearChat: () => {
    const activeId = get().activeEntityId;
    const entity = get().entities.find(e => e.id === activeId);
    const greeting = entity ? `*As névoas do Triângulo revelam ${entity.name}...*\n\nEstou manifestado neste círculo. Fale, mortal.` : '*O Triângulo está limpo.*';
    
    set({
      messages: [
        {
          role: 'assistant',
          content: greeting,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    });
    // Auto-save clearing
    setTimeout(() => get().saveSession(), 100);
  },

  // Pull local model via backend
  pullModel: async () => {
    if (get().isPulling) return;
    
    set({ isPulling: true, pullProgress: { status: 'Iniciando evocação...', completed: 0, total: 100 } });
    try {
      const response = await fetch(`${API_BASE}/api/pull-model`, { method: 'POST' });
      if (!response.ok) throw new Error('Falha ao abrir portal astral');
      
      await get().pollPullStatus();
    } catch (error) {
      console.error('Error initiating pull:', error);
      set({ isPulling: false });
      get().showToast('❌ O ritual de evocação falhou.');
    }
  },

  pollPullStatus: async () => {
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    
    while (true) {
      try {
        const response = await fetch(`${API_BASE}/api/pull-model/status`);
        if (!response.ok) throw new Error('Erro ao consultar status');
        
        const data = await response.json();
        
        if (data.status === 'pulling') {
          set({ 
            isPulling: true,
            pullProgress: { 
              status: data.message || 'Evocando...', 
              completed: data.completed || 0, 
              total: data.total || 100 
            } 
          });
        } else if (data.status === 'completed') {
          set({ 
            isPulling: false,
            pullProgress: { status: 'Manifestação Concluída!', completed: 100, total: 100 } 
          });
          get().showToast('✨ O modelo (Gemma 2B) desceu ao nosso plano!');
          break;
        } else if (data.status === 'error') {
          set({ isPulling: false });
          get().showToast(`❌ O ritual de evocação falhou: ${data.message}`);
          break;
        }
      } catch (err) {
        console.error('Erro no polling do pull do modelo:', err);
      }
      await delay(1000);
    }
  },

  checkActivePull: async () => {
    try {
      const response = await fetch(`${API_BASE}/api/pull-model/status`);
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'pulling') {
          set({ 
            isPulling: true, 
            pullProgress: { 
              status: data.message || 'Evocando...', 
              completed: data.completed || 0, 
              total: data.total || 100 
            } 
          });
          get().pollPullStatus();
        }
      }
    } catch (e) {
      console.error('Erro ao checar pull ativo na inicialização:', e);
    }
  }
}));
