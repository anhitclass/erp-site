import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { scrollToId } from './motion.js';

// Shared actions between sections: opening Sophia from any button,
// and pre-selecting an industry in the blueprint from the Industries list.
const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatDraft, setChatDraft] = useState(null);
  const [blueprintPreset, setBlueprintPreset] = useState(null);

  const openChat = useCallback((draft) => {
    setChatDraft(typeof draft === 'string' ? { text: draft, at: Date.now() } : null);
    setChatOpen(true);
  }, []);

  const closeChat = useCallback(() => setChatOpen(false), []);

  const planFor = useCallback((industry) => {
    setBlueprintPreset({ industry, at: Date.now() });
    scrollToId('blueprint');
  }, []);

  const value = useMemo(
    () => ({ chatOpen, chatDraft, openChat, closeChat, blueprintPreset, planFor }),
    [chatOpen, chatDraft, openChat, closeChat, blueprintPreset, planFor],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error('useSite must be used inside <SiteProvider>');
  return context;
}
