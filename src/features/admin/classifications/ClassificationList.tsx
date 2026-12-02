import { keepPreviousData } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { Link } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import type { AdminClassificationResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DataTable } from '@/shared/components/DataTable'
import { TablePagination } from '@/shared/components/TablePagination'
import { useToast } from '@/shared/hooks/useToast'
import { formatNumber, pluralize } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

import { initials } from '../shared/initials'
import {
  useClassificationList,
  useDeleteClassification,
  WORDS,
  type ClassificationKind,
} from './kinds'

const PAGE_SIZE = 25

/** An author's biography or a publisher's description; genres have neither. */
const about = (row: AdminClassificationResponse) => row.biography ?? row.description

/**
 * The table of one kind, with its pagination and its delete dialog. The page keys it by `kind`:
 * the list hook is chosen by kind, so a change of tab mounts a new one.
 */
export function ClassificationList({
  kind,
  q,
  page,
  onPage,
  onClearSearch,
  onEdit,
  onDeleted,
}: {
  kind: ClassificationKind
  q: string
  /** Page counted from 1. */
  page: number
  onPage: (page: number) => void
  /** Only given while a search is set; without it "Ningún … coincide" has nothing to clear. */
  onClearSearch?: () => void
  onEdit: (row: AdminClassificationResponse) => void
  /** The row that opened the dialog is gone: the page moves the focus. */
  onDeleted: () => void
}) {
  const words = WORDS[kind]
  const useList = useClassificationList(kind)
  const list = useList(
    { size: PAGE_SIZE, ...(page > 1 && { page: page - 1 }), ...(q && { q }) },
    { query: { placeholderData: keepPreviousData } },
  )
  const rows = list.data?.content ?? []
  const total = list.data?.page?.totalElements ?? 0

  const actions = useDeleteClassification(kind)
  const toasts = useToast()
  const [deleting, setDeleting] = useState<AdminClassificationResponse>()
  const [failure, setFailure] = useState<string>()
  const reasons = useId()

  async function confirmDelete() {
    if (!deleting) return
    setFailure(undefined)
    try {
      await actions.remove(deleting.id ?? '')
      setDeleting(undefined)
      toasts.message(words.deleted)
      onDeleted()
    } catch (error) {
      setFailure(toUserMessage(error, { audience: 'admin' }))
    }
  }

  return (
    <>
      <DataTable
        label={words.tab}
        query={list}
        isEmpty={rows.length === 0}
        noResults={{
          // With no search set there is nothing to match against: the list is simply empty.
          title: q
            ? `${words.none} ${words.one} coincide`
            : `Aún no hay ${words.tab.toLowerCase()}`,
          hint: q
            ? `Prueba con otro nombre o crea ${words.a} ${words.one} ${words.fresh}.`
            : `Crea ${words.first} con «${words.newLabel}».`,
          onClear: onClearSearch,
        }}
        footer={
          <TablePagination page={page} pageSize={PAGE_SIZE} total={total} onChange={onPage} />
        }
      >
        <table className="w-full text-[0.8125rem]">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="py-2.5 ps-5 text-start font-semibold">
                Nombre
              </th>
              <th scope="col" className="py-2.5 text-end font-semibold">
                Productos
              </th>
              <th scope="col" className="w-44">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => {
              const used = row.productCount ?? 0
              const reason = `No se puede eliminar: ${used === 1 ? 'lo usa 1 producto' : `lo usan ${used} productos`}`
              return (
                <tr key={row.id}>
                  <th scope="row" className="py-2.5 ps-5 text-start">
                    <span className="flex items-center gap-3">
                      {kind !== 'genres' && (
                        <span
                          aria-hidden="true"
                          className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-bold text-muted-foreground"
                        >
                          {row.imageUrl ? (
                            <img src={row.imageUrl} alt="" className="size-full object-cover" />
                          ) : (
                            initials(row.name ?? '')
                          )}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="font-semibold">{row.name}</span>
                        {about(row) && (
                          <span className="mt-0.5 line-clamp-2 block max-w-[60ch] text-xs font-normal text-muted-foreground">
                            {about(row)}
                          </span>
                        )}
                      </span>
                    </span>
                  </th>
                  <td className="py-2.5 text-end tabular-nums">
                    {used > 0 ? (
                      <Link
                        to={`/admin/products?${words.productsParam}=${row.id}`}
                        aria-label={`${pluralize(used, 'producto', 'productos')} de ${row.name}`}
                        className="hover:underline"
                      >
                        {formatNumber(used)}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">0</span>
                    )}
                  </td>
                  <td className="py-2.5 pe-4">
                    <span className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Editar ${row.name}`}
                        onClick={() => onEdit(row)}
                      >
                        Editar
                      </Button>
                      {/* The span carries the tooltip: the button has no pointer events while unavailable. */}
                      <span title={used > 0 ? reason : undefined}>
                        <Button
                          variant="ghost-destructive"
                          size="sm"
                          className="aria-disabled:text-muted-foreground"
                          aria-label={`Eliminar ${row.name}`}
                          aria-describedby={used > 0 ? `${reasons}-${row.id}` : undefined}
                          // Not `disabled`: it stays focusable, so the reason below can be reached by keyboard.
                          aria-disabled={used > 0 || undefined}
                          onClick={() => {
                            if (used > 0) return
                            setFailure(undefined)
                            setDeleting(row)
                          }}
                        >
                          Eliminar
                        </Button>
                      </span>
                      {used > 0 && (
                        <span id={`${reasons}-${row.id}`} className="sr-only">
                          {reason}
                        </span>
                      )}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </DataTable>

      {deleting && (
        <ConfirmDialog
          title={`¿Eliminar ${words.the} ${words.one} «${deleting.name}»?`}
          description={`Ningún producto ${words.it} usa. No se puede deshacer.`}
          confirmLabel="Eliminar"
          busyLabel="Eliminando…"
          busy={actions.busy}
          error={failure}
          onConfirm={() => void confirmDelete()}
          onClose={() => setDeleting(undefined)}
        />
      )}
    </>
  )
}
