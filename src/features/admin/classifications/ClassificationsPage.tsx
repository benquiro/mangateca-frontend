import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import {
  useAdminListAuthors,
  useAdminListGenres,
  useAdminListPublishers,
} from '@/shared/api/generated/endpoints/admin-classifications/admin-classifications'
import type { AdminClassificationResponse } from '@/shared/api/generated/model'
import { SearchInput } from '@/shared/components/SearchInput'
import { Button } from '@/shared/ui/button'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { ClassificationDialog } from './ClassificationDialog'
import { ClassificationList } from './ClassificationList'
import { KINDS, WORDS, type ClassificationKind } from './kinds'

const DEBOUNCE_MS = 300

/** A9 · Clasificaciones (`/admin/classifications`): the tab, the search and the page live in the URL. */
export function ClassificationsPage() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab')
  const kind: ClassificationKind = KINDS.find((value) => value === tab) ?? 'genres'
  const q = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const title = useRef<HTMLHeadingElement>(null)
  // `item` is the row being edited; an empty object is a new one.
  const [dialog, setDialog] = useState<{ item?: AdminClassificationResponse }>()

  // The tab counts do not follow the search: one call of one item each, read for its total.
  const counts = {
    genres: useAdminListGenres({ size: 1 }).data?.page?.totalElements,
    authors: useAdminListAuthors({ size: 1 }).data?.page?.totalElements,
    publishers: useAdminListPublishers({ size: 1 }).data?.page?.totalElements,
  }

  /** A new tab or search starts again from page one unless the patch sets the page. */
  const change = (patch: Record<string, string | undefined>) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined) next.delete(key)
        else next.set(key, value)
      }
      if (!('page' in patch)) next.delete('page')
      return next
    })

  // shortcut: the box is filled from the URL only on mount; "back" does not refill it, upgrade with an effect on `q` if it matters.
  const [draft, setDraft] = useState(q)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const onSearch = (value: string) => {
    setDraft(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => change({ q: value.trim() || undefined }), DEBOUNCE_MS)
  }
  const clearSearch = () => {
    clearTimeout(timer.current)
    setDraft('')
    change({ q: undefined })
  }

  return (
    <>
      <title>Mangateca · Clasificaciones</title>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1
            ref={title}
            tabIndex={-1}
            className="text-[1.75rem] font-extrabold tracking-tight outline-none"
          >
            Clasificaciones
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Los géneros, autores y editoriales que se asignan a los productos.
          </p>
        </div>
        <Button className="h-10 px-4" onClick={() => setDialog({})}>
          <Plus aria-hidden="true" />
          {WORDS[kind].newLabel}
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <ToggleGroup
          variant="segmented"
          aria-label="Clasificación"
          className="flex-wrap"
          options={KINDS.map((value) => ({
            value,
            label: WORDS[value].tab,
            count: counts[value],
          }))}
          value={kind}
          onValueChange={(value) => change({ tab: value === 'genres' ? undefined : value })}
        />
        <div className="w-80 max-w-full">
          <SearchInput
            id="classification-search"
            label={WORDS[kind].search}
            placeholder="Buscar por nombre"
            value={draft}
            onChange={(event) => onSearch(event.target.value)}
          />
        </div>
      </div>

      <ClassificationList
        key={kind}
        kind={kind}
        q={q}
        page={page}
        onPage={(next) => change({ page: next > 1 ? String(next) : undefined })}
        onClearSearch={q ? clearSearch : undefined}
        onEdit={(item) => setDialog({ item })}
        onDeleted={() => setTimeout(() => title.current?.focus(), 0)}
      />
      <p className="mt-3 text-xs text-muted-foreground">
        Solo se puede eliminar lo que ningún producto usa. Para quitarlo de un producto, edítalo en
        Productos.
      </p>

      {dialog && (
        <ClassificationDialog
          key={dialog.item?.id}
          kind={kind}
          item={dialog.item}
          onClose={() => setDialog(undefined)}
        />
      )}
    </>
  )
}
