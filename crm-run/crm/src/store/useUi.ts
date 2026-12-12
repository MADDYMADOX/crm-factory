import { create } from 'zustand'
import type { CompanyInput, ContactInput, DealInput, TaskInput } from '../types'

/** Which create or edit panel is open. With an id it edits, without one it creates. */
export type Panel =
  | { kind: 'contact'; id?: string; defaults?: Partial<ContactInput> }
  | { kind: 'company'; id?: string; defaults?: Partial<CompanyInput> }
  | { kind: 'deal'; id?: string; defaults?: Partial<DealInput> }
  | { kind: 'task'; id?: string; defaults?: Partial<TaskInput> }
  | { kind: 'user'; id?: string }

export interface Deletion {
  kind: 'contact' | 'company' | 'deal' | 'task'
  ids: string[]
  /** Runs just before the records go, for example to leave a detail page. */
  before?: () => void
}

interface UiState {
  panel: (Panel & { nonce: number }) | null
  deletion: Deletion | null
  /** Deal waiting for a lost reason. */
  losingDealId: string | null
  paletteOpen: boolean
  openPanel: (panel: Panel) => void
  closePanel: () => void
  askDelete: (deletion: Deletion) => void
}

let nonce = 0

/** Short-lived interface state. Nothing here is saved. */
export const useUi = create<UiState>()((set) => ({
  panel: null,
  deletion: null,
  losingDealId: null,
  paletteOpen: false,
  openPanel: (panel) => set({ panel: { ...panel, nonce: ++nonce } }),
  closePanel: () => set({ panel: null }),
  askDelete: (deletion) => set({ deletion }),
}))
