import cn from 'classnames';
import {
  type ChangeEventHandler,
  type KeyboardEventHandler,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDebounce } from '@uidotdev/usehooks';

import s from '../../style.module.css';
import { ModalInputRow } from '../../modal/InputRow';
import { ModalBody } from '../../modal/Body';
import { useSearch } from '../../context';
import { ALL_GROUP_ID, COMMUNITY_GROUP_ID, goToEntries, groups } from '../../constants';
import { searchInCommunity } from '../../apis/community';
import { looksLikeQuestion } from '../../lib/looksLikeQuestion';
import { hashQuery } from '../../lib/queryHash';
import { FilterChips } from './FilterChips';
import { ResultsList } from './ResultsList';
import { SkeletonResults } from './SkeletonResults';
import { fetchResults } from './fetchResults';
import type { ResultWithArea } from './types';
import { ArrowRight, Sparkles } from 'lucide';
import { IconReact } from '~/components/Icon/Icon';

/*
 * The "Ask AI" row is the first item of the list. The other items follow
 * it. The row shows only when the field has text.
 */
const AI_ROW_INDEX = 0;
const FIRST_LIST_INDEX = 1;
const NO_SELECTION = -1;

/*
 * A search without a cache takes more than one second on the server. The
 * request starts when the visitor stops, not for each key.
 */
const DEBOUNCE_MS = 300;

function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return true;
  const uaData = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData;
  const platform = uaData?.platform ?? navigator.platform ?? '';
  return /Mac|iPhone|iPad|iPod/i.test(platform);
}

/*
 * The row that Enter opens when the visitor did not move the selection:
 * "Ask AI" for a question, the first result for each other query. An empty
 * field has no selection, thus Enter does not open a page by accident.
 */
function defaultIndexFor(query: string): number {
  const trimmed = query.trim();
  if (!trimmed) return NO_SELECTION;
  return looksLikeQuestion(trimmed) ? AI_ROW_INDEX : FIRST_LIST_INDEX;
}

export function SearchScreen() {
  const {
    state: { searchInput, selectedGroup },
    actions: { setSearchInput, setSelectedGroup, closeModal, goAi },
    telemetry: { trackSearchQuery, trackResultClick, trackAskAiChosen },
  } = useSearch();

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(() => defaultIndexFor(searchInput));
  const [results, setResults] = useState<ResultWithArea[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [communityCount, setCommunityCount] = useState(0);
  // True after the visitor moves the selection with the arrow keys.
  const movedSelectionRef = useRef(false);
  const queryHashRef = useRef('');
  const isMac = useMemo(isMacPlatform, []);

  const trimmedInput = searchInput.trim();
  const debouncedSearchTerm = useDebounce<string>(trimmedInput, DEBOUNCE_MS);
  const isPending = trimmedInput !== debouncedSearchTerm;
  const isEmpty = !trimmedInput;
  const isBusy = !isEmpty && (isLoading || isPending);
  const hasResults = results.length > 0;
  const isQueryLongEnough = debouncedSearchTerm.length >= 2;
  const isQuestion = looksLikeQuestion(trimmedInput);
  const defaultIndex = defaultIndexFor(trimmedInput);
  const listLength = isEmpty ? goToEntries.length : isBusy ? 0 : results.length;
  const firstIndex = isEmpty ? FIRST_LIST_INDEX : AI_ROW_INDEX;
  const lastIndex = Math.max(firstIndex, FIRST_LIST_INDEX + listLength - 1);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  useEffect(() => {
    if (!isQueryLongEnough) {
      setResults([]);
      setIsLoading(false);
      return;
    }
    const group = groups.find((g) => g.id === selectedGroup);
    const mode =
      selectedGroup === COMMUNITY_GROUP_ID || !group?.filter
        ? ({ kind: 'community' } as const)
        : ({ kind: 'docs', filter: group.filter } as const);
    const controller = new AbortController();
    setIsLoading(true);
    Promise.all([
      fetchResults(debouncedSearchTerm, mode, controller.signal),
      hashQuery(debouncedSearchTerm),
    ])
      .then(([res, queryHash]) => {
        if (controller.signal.aborted) return;
        queryHashRef.current = queryHash;
        setResults(res);
        setIsLoading(false);
        trackSearchQuery({
          group: selectedGroup,
          result_count: res.length,
          query_hash: queryHash,
          looks_like_question: looksLikeQuestion(debouncedSearchTerm),
        });
      })
      .catch((error) => {
        if ((error as Error)?.name === 'AbortError') return;
        setIsLoading(false);
      });
    return () => controller.abort();
  }, [debouncedSearchTerm, selectedGroup, isQueryLongEnough, trackSearchQuery]);

  useEffect(() => {
    if (!isQueryLongEnough) {
      setCommunityCount(0);
      return;
    }
    const controller = new AbortController();
    searchInCommunity(debouncedSearchTerm, controller.signal)
      .then((res) => {
        const unique = new Set(res.map((r) => r.url));
        setCommunityCount(unique.size);
      })
      .catch((error) => {
        if ((error as Error)?.name === 'AbortError') return;
        setCommunityCount(0);
      });
    return () => controller.abort();
  }, [debouncedSearchTerm, isQueryLongEnough]);

  const showCommunity = communityCount > 1;

  useEffect(() => {
    if (!showCommunity && selectedGroup === COMMUNITY_GROUP_ID) {
      setSelectedGroup(ALL_GROUP_ID);
    }
  }, [showCommunity, selectedGroup, setSelectedGroup]);

  // New results: the selection goes back to the default row.
  useEffect(() => {
    if (!movedSelectionRef.current) setSelectedIndex(defaultIndex);
  }, [results, defaultIndex]);

  useEffect(() => {
    if (!bodyRef.current) return;
    const el = bodyRef.current.querySelector('[data-selected="true"]');
    if (el) (el as HTMLElement).scrollIntoView({ block: 'nearest', behavior: 'auto' });
  }, [selectedIndex]);

  const askAi = (via: 'click' | 'enter' | 'shortcut') => {
    trackAskAiChosen({
      via,
      has_query: !isEmpty,
      looks_like_question: isQuestion,
      preselected: via === 'enter' && isQuestion && !movedSelectionRef.current,
    });
    goAi(trimmedInput);
  };

  const trackResult = (index: number, via: 'click' | 'enter') => {
    const result = results[index];
    if (!result) return;
    trackResultClick({
      position: index,
      group: selectedGroup,
      source: result.area.id,
      query_hash: queryHashRef.current,
      via,
    });
  };

  const activateSelection = () => {
    if (!isEmpty && selectedIndex === AI_ROW_INDEX) {
      askAi('enter');
      return;
    }
    const listIndex = selectedIndex - FIRST_LIST_INDEX;
    if (isEmpty) {
      const entry = goToEntries[listIndex];
      if (entry) window.location.href = entry.url;
      return;
    }
    if (isBusy) return;
    const result = results[listIndex];
    if (!result) return;
    trackResult(listIndex, 'enter');
    window.location.href = result.url;
  };

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      movedSelectionRef.current = true;
      setSelectedIndex((prev) => (prev < firstIndex || prev >= lastIndex ? firstIndex : prev + 1));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      movedSelectionRef.current = true;
      setSelectedIndex((prev) => (prev <= firstIndex || prev > lastIndex ? lastIndex : prev - 1));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) askAi('shortcut');
      else activateSelection();
    }
  };

  const setQuery = (value: string) => {
    setSearchInput(value);
    movedSelectionRef.current = false;
    setSelectedIndex(defaultIndexFor(value));
  };

  const handleChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    setQuery(e.target.value);
  };

  const handleGroupSelect = (id: string) => {
    movedSelectionRef.current = false;
    setSelectedGroup(id);
  };

  return (
    <>
      <ModalInputRow
        inputRef={inputRef}
        name="query"
        placeholder="Search or ask anything…"
        value={searchInput}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onClose={closeModal}
      />
      {!isEmpty && (
        <div className={s.pinnedRow}>
          <button
            type="button"
            className={cn(s.row, selectedIndex === AI_ROW_INDEX && s.rowSelected)}
            onMouseEnter={() => setSelectedIndex(AI_ROW_INDEX)}
            onClick={() => askAi('click')}
          >
            <span className={s.rowIcon}>
              <IconReact icon={Sparkles} />
            </span>
            <span className={cn(s.rowLabel, s.rowLabelOneLine)}>
              <strong>Ask AI</strong> about &ldquo;{trimmedInput}&rdquo;
            </span>
            <span className={s.rowHint} aria-hidden>
              <span className={s.triggerKbd}>
                <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd>
                <kbd>↵</kbd>
              </span>
            </span>
          </button>
        </div>
      )}
      <ModalBody ref={bodyRef} className={isEmpty ? s.cardBodyEndAligned : undefined}>
        {isEmpty ? (
          <>
            <div className={s.sectionLabel}>Quick links</div>
            {goToEntries.map((entry, i) => {
              const idx = i + FIRST_LIST_INDEX;
              return (
                <a
                  key={entry.url}
                  href={entry.url}
                  className={cn(s.row, selectedIndex === idx && s.rowSelected)}
                  data-selected={selectedIndex === idx || undefined}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={closeModal}
                >
                  <span className={s.rowIcon}>
                    <IconReact icon={ArrowRight} />
                  </span>
                  <span className={s.rowLabel}>{entry.label}</span>
                </a>
              );
            })}
          </>
        ) : (
          <>
            <FilterChips
              selected={selectedGroup}
              onSelect={handleGroupSelect}
              showCommunity={showCommunity}
            />

            {isBusy ? (
              <SkeletonResults />
            ) : hasResults ? (
              <ResultsList
                results={results}
                selectedIndex={selectedIndex - FIRST_LIST_INDEX}
                onHover={(i) => setSelectedIndex(i + FIRST_LIST_INDEX)}
                onOpen={(i) => trackResult(i, 'click')}
              />
            ) : null}

            {!isBusy && !hasResults && isQueryLongEnough && (
              <p className={s.statusLine}>
                Sorry, no results found for &ldquo;{trimmedInput}&rdquo;.
              </p>
            )}
          </>
        )}
      </ModalBody>
    </>
  );
}
