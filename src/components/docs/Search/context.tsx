import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ALL_GROUP_ID } from './constants';
import { capture, captureBeforeUnload, isPostHogReady, makeSessionId } from './lib/posthog';

export type Screen = 'search' | 'ai';

type SearchState = {
  screen: Screen;
  searchInput: string;
  selectedGroup: string;
};

type SearchActions = {
  setSearchInput: (value: string) => void;
  setSelectedGroup: (id: string) => void;
  closeModal: () => void;
  /** Go back to the search, with the query that it had. */
  goSearch: () => void;
  goAi: (question?: string) => void;
};

type Telemetry = {
  posthogReady: boolean;
  trackSearchQuery: (props: {
    group: string;
    result_count: number;
    query_hash: string;
    looks_like_question: boolean;
    low_confidence: boolean;
  }) => void;
  trackResultClick: (props: {
    position: number;
    group: string;
    source: string;
    query_hash: string;
    via: 'click' | 'enter';
  }) => void;
  trackAskAiChosen: (props: {
    via: 'click' | 'enter' | 'shortcut';
    has_query: boolean;
    looks_like_question: boolean;
    low_confidence: boolean;
    preselected: boolean;
  }) => void;
  trackAiQuestion: (props: { turn_index: number }) => void;
  trackAiFeedback: (props: {
    sentiment: 'up' | 'down';
    turn_index: number;
    question?: string;
  }) => void;
};

type SearchMeta = {
  aiInitialQuestion: string | undefined;
};

type SearchContextValue = {
  state: SearchState;
  actions: SearchActions;
  meta: SearchMeta;
  telemetry: Telemetry;
};

const SearchContext = createContext<SearchContextValue | null>(null);

export function useSearch(): SearchContextValue {
  const value = useContext(SearchContext);
  if (!value) throw new Error('useSearch must be used within a SearchProvider');
  return value;
}

type ProviderProps = {
  onClose: () => void;
  children: ReactNode;
};

export function SearchProvider({ onClose, children }: ProviderProps) {
  const [screen, setScreen] = useState<Screen>('search');
  const [searchInput, setSearchInput] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>(ALL_GROUP_ID);
  const [aiInitialQuestion, setAiInitialQuestion] = useState<string | undefined>(undefined);

  /*
   * The two screens share the text field state. The search query stays
   * here while the AI screen is open, and "back" puts it in the field again.
   */
  const screenRef = useRef<Screen>(screen);
  screenRef.current = screen;
  const searchInputRef = useRef(searchInput);
  searchInputRef.current = searchInput;
  const savedSearchQueryRef = useRef('');

  const sessionIdRef = useRef<string>('');
  if (!sessionIdRef.current) sessionIdRef.current = makeSessionId();
  const usedSearchRef = useRef(false);
  const usedAiRef = useRef(false);
  const ranQueriesRef = useRef(0);
  const submittedQuestionsRef = useRef(0);
  const [posthogReady, setPosthogReady] = useState<boolean>(() => isPostHogReady());

  useEffect(() => {
    if (posthogReady) return;
    const interval = window.setInterval(() => {
      if (isPostHogReady()) {
        setPosthogReady(true);
        window.clearInterval(interval);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [posthogReady]);

  useEffect(() => {
    const sessionId = sessionIdRef.current;
    capture('search_modal_opened', { session_id: sessionId });
    return () => {
      capture('search_modal_closed', {
        session_id: sessionId,
        used_search: usedSearchRef.current,
        used_ai: usedAiRef.current,
        ran_query_count: ranQueriesRef.current,
        submitted_question_count: submittedQuestionsRef.current,
      });
    };
  }, []);

  const markPathUsed = useCallback((path: 'search' | 'ai') => {
    const usedRef = path === 'search' ? usedSearchRef : usedAiRef;
    const otherUsedRef = path === 'search' ? usedAiRef : usedSearchRef;
    if (usedRef.current) return;
    usedRef.current = true;
    const sessionId = sessionIdRef.current;
    if (otherUsedRef.current) {
      capture('search_path_fallback', {
        session_id: sessionId,
        from: path === 'search' ? 'ai' : 'search',
        to: path,
      });
    } else {
      capture('search_path_chosen', { session_id: sessionId, path });
    }
  }, []);

  const trackSearchQuery = useCallback<Telemetry['trackSearchQuery']>((props) => {
    ranQueriesRef.current += 1;
    capture('search_query_ran', { session_id: sessionIdRef.current, ...props });
  }, []);

  /*
   * The search runs for each query, also for a query that goes to the AI.
   * Thus a click on a result, not a query, shows that the visitor used the
   * search path.
   */
  const trackResultClick = useCallback<Telemetry['trackResultClick']>(
    (props) => {
      markPathUsed('search');
      captureBeforeUnload('search_result_clicked', { session_id: sessionIdRef.current, ...props });
    },
    [markPathUsed],
  );

  const trackAskAiChosen = useCallback<Telemetry['trackAskAiChosen']>((props) => {
    capture('search_ask_ai_chosen', { session_id: sessionIdRef.current, ...props });
  }, []);

  const trackAiQuestion = useCallback<Telemetry['trackAiQuestion']>(
    (props) => {
      submittedQuestionsRef.current += 1;
      capture('ai_question_asked', { session_id: sessionIdRef.current, ...props });
      markPathUsed('ai');
    },
    [markPathUsed],
  );

  const trackAiFeedback = useCallback<Telemetry['trackAiFeedback']>((props) => {
    capture('ai_answer_feedback', { session_id: sessionIdRef.current, ...props });
  }, []);

  const goSearch = useCallback(() => {
    if (screenRef.current === 'ai') setSearchInput(savedSearchQueryRef.current);
    setScreen('search');
    setAiInitialQuestion(undefined);
  }, []);

  const goAi = useCallback((question?: string) => {
    if (screenRef.current === 'search') savedSearchQueryRef.current = searchInputRef.current;
    const trimmed = question?.trim();
    setAiInitialQuestion(trimmed || undefined);
    setSearchInput('');
    setScreen('ai');
  }, []);

  const value = useMemo<SearchContextValue>(
    () => ({
      state: { screen, searchInput, selectedGroup },
      actions: { setSearchInput, setSelectedGroup, closeModal: onClose, goSearch, goAi },
      meta: { aiInitialQuestion },
      telemetry: {
        posthogReady,
        trackSearchQuery,
        trackResultClick,
        trackAskAiChosen,
        trackAiQuestion,
        trackAiFeedback,
      },
    }),
    [
      screen,
      searchInput,
      selectedGroup,
      onClose,
      goSearch,
      goAi,
      aiInitialQuestion,
      posthogReady,
      trackSearchQuery,
      trackResultClick,
      trackAskAiChosen,
      trackAiQuestion,
      trackAiFeedback,
    ],
  );

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}
