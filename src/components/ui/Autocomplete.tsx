import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

export interface AutocompleteOption {
  value: string;
  label: string;
  subtitle?: string;
  searchText?: string;
  disabled?: boolean;
  rightSlot?: React.ReactNode;
}

interface AutocompleteProps {
  label: string;
  placeholder?: string;
  options: AutocompleteOption[];
  value: string;
  onChange: (value: string) => void;
  emptyMessage?: string;
}

export function Autocomplete({
  label,
  placeholder = 'Digite para pesquisar...',
  options,
  value,
  onChange,
  emptyMessage = 'Nenhum resultado encontrado.',
}: AutocompleteProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const selectedOption = options.find((o) => o.value === value) ?? null;

  useEffect(() => {
    if (!open) {
      setQuery(selectedOption ? selectedOption.label : '');
    }
  }, [value, selectedOption, open]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = options.filter((opt) => {
    if (!normalizedQuery) return true;
    const haystack = `${opt.label} ${opt.subtitle ?? ''} ${opt.searchText ?? ''}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, open]);

  function selectOption(opt: AutocompleteOption) {
    if (opt.disabled) return;
    onChange(opt.value);
    setQuery(opt.label);
    setOpen(false);
  }

  function handleClear() {
    onChange('');
    setQuery('');
    setOpen(true);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[highlightedIndex];
      if (target && !target.disabled) {
        selectOption(target);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
        {label}
      </label>

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={open ? query : selectedOption?.label ?? ''}
          placeholder={placeholder}
          onFocus={() => {
            setQuery('');
            setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full pl-10 pr-16 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange"
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Limpar seleção"
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-brand-elevated transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (!open) setQuery('');
              setOpen((prev) => !prev);
            }}
            aria-label="Abrir lista"
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-brand-elevated transition-colors"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl bg-brand-surface border border-brand-border shadow-2xl py-1">
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-zinc-400 text-center">
              {emptyMessage}
            </div>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={opt.disabled}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => selectOption(opt)}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                    opt.disabled
                      ? 'opacity-50 cursor-not-allowed'
                      : isHighlighted
                      ? 'bg-brand-elevated text-white'
                      : isSelected
                      ? 'bg-brand-orange/15 text-white'
                      : 'text-zinc-200 hover:bg-brand-elevated'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{opt.label}</p>
                    {opt.subtitle && (
                      <p className="text-xs text-zinc-400 truncate">{opt.subtitle}</p>
                    )}
                  </div>
                  {opt.rightSlot && <div className="shrink-0">{opt.rightSlot}</div>}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
