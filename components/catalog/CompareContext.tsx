'use client';

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

const MAX_COMPARE = 3;

interface CompareValue {
  selected: string[];
  has: (name: string) => boolean;
  toggle: (name: string) => void;
  remove: (name: string) => void;
  modalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const CompareContext = createContext<CompareValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const has = useCallback((name: string) => selected.includes(name), [selected]);

  const remove = useCallback((name: string) => {
    setSelected((s) => s.filter((x) => x !== name));
  }, []);

  const toggle = useCallback((name: string) => {
    setSelected((s) => {
      if (s.includes(name)) return s.filter((x) => x !== name);
      if (s.length >= MAX_COMPARE) {
        alert('最多对比 3 个 skill');
        return s;
      }
      return [...s, name];
    });
  }, []);

  const openModal = useCallback(() => {
    setSelected((s) => {
      if (s.length >= 2) setModalOpen(true);
      return s;
    });
  }, []);

  const closeModal = useCallback(() => setModalOpen(false), []);

  return (
    <CompareContext.Provider
      value={{ selected, has, toggle, remove, modalOpen, openModal, closeModal }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare(): CompareValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare 必须在 CompareProvider 内部使用');
  }
  return ctx;
}
