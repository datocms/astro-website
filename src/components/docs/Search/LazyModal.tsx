import { useEffect } from 'react';

import { ModalBackdrop } from './modal/Backdrop';
import { ModalCard } from './modal/Card';
import { SearchProvider, useSearch } from './context';
import { SearchScreen } from './screens/SearchScreen/SearchScreen';
import { AiScreen } from './screens/AiScreen/AiScreen';

type Phase = 'closed' | 'open' | 'closing';

function ScreenSwitch() {
  const {
    state: { screen },
  } = useSearch();
  if (screen === 'search') return <SearchScreen />;
  return <AiScreen />;
}

function ModalContents({ onClose, phase }: { onClose: () => void; phase: Phase }) {
  const {
    state: { screen },
    actions: { goSearch },
  } = useSearch();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (screen === 'search') onClose();
      else goSearch();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, goSearch, screen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <ModalBackdrop onMouseDown={handleBackdropClick} phase={phase}>
      <ModalCard phase={phase}>
        <ScreenSwitch />
      </ModalCard>
    </ModalBackdrop>
  );
}

export default function LazyModal({ onClose, phase }: { onClose: () => void; phase: Phase }) {
  return (
    <SearchProvider onClose={onClose}>
      <ModalContents onClose={onClose} phase={phase} />
    </SearchProvider>
  );
}
