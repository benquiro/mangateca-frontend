import { useQueryClient } from '@tanstack/react-query'
import { PanelsTopLeft, Plus } from 'lucide-react'
import { useRef, useState } from 'react'

import { toUserMessage } from '@/shared/api/errors'
import {
  getGetAdminCollectionQueryKey,
  getListAdminCollectionsQueryKey,
  getListAdminCollectionsQueryOptions,
  useDeleteCollection,
  useListAdminCollections,
  useUpdateCollection,
  useUpdateCollectionStatus,
} from '@/shared/api/generated/endpoints/admin-collections/admin-collections'
import type { AdminCollectionResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DataTable } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/EmptyState'
import { useToast } from '@/shared/hooks/useToast'
import { formatNumber } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

import { CollectionDialog } from './CollectionDialog'
import { CollectionRow } from './CollectionRow'
import { moveCollection } from './reorder'

// shortcut: one page of 100 collections, with no pagination; upgrade to pages if a store ever has more.
const PAGE_SIZE = 100

/** A11 · Colecciones (`/admin/collections`): the order of the list is the order of the store's home. */
export function CollectionsPage() {
  const queryClient = useQueryClient()
  const toasts = useToast()
  const list = useListAdminCollections({ size: PAGE_SIZE })
  const items = list.data?.content ?? []
  const onHome = items.filter((item) => item.status === 'PUBLISHED').length

  const update = useUpdateCollection()
  const changeStatus = useUpdateCollectionStatus()
  const remove = useDeleteCollection()
  const [saving, setSaving] = useState(false)
  // A refused move or switch stays on screen until closed: a toast would vanish before it is read.
  const [notice, setNotice] = useState<string>()
  const [dialog, setDialog] = useState<{ collection?: AdminCollectionResponse }>()
  const [deleting, setDeleting] = useState<AdminCollectionResponse>()
  const [failure, setFailure] = useState<string>()
  const title = useRef<HTMLHeadingElement>(null)

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: getListAdminCollectionsQueryKey() })

  /**
   * Moves a collection one place. The API has no reorder call: the list is read again, moved and
   * numbered 1, 2, 3…, and each collection that changes number is saved with the rest of its
   * fields. The calls go one after another, so a failure leaves the first ones saved (the list is
   * read again either way); another administrator's edit in between would be overwritten.
   */
  async function move(id: string, direction: -1 | 1) {
    setNotice(undefined)
    setSaving(true)
    try {
      const fresh = await queryClient.fetchQuery({
        ...getListAdminCollectionsQueryOptions({ size: PAGE_SIZE }),
        staleTime: 0,
      })
      const result = moveCollection(fresh.content ?? [], id, direction)
      if (!result) {
        setNotice('El orden cambió mientras trabajabas. Actualizamos la lista.')
        return
      }
      for (const { item, position } of result.changes) {
        await update.mutateAsync({
          id: item.id ?? '',
          data: {
            slug: item.slug ?? '',
            title: item.title ?? '',
            description: item.description ?? null,
            imageUrl: item.imageUrl ?? null,
            position,
          },
        })
      }
      toasts.message('Orden del inicio actualizado')
    } catch (error) {
      setNotice(toUserMessage(error, { audience: 'admin' }))
    } finally {
      await refresh()
      setSaving(false)
      // The list was reordered under the button: put the focus back on it (or on its twin at the end of the list).
      setTimeout(() => {
        const up = document.getElementById(`move-${id}-up`) as HTMLButtonElement | null
        const down = document.getElementById(`move-${id}-down`) as HTMLButtonElement | null
        ;(direction === -1 && !up?.disabled ? up : !down?.disabled ? down : up)?.focus()
      }, 0)
    }
  }

  async function toggle(collection: AdminCollectionResponse, published: boolean) {
    const id = collection.id ?? ''
    setNotice(undefined)
    try {
      await changeStatus.mutateAsync({ id, data: { status: published ? 'PUBLISHED' : 'DRAFT' } })
      toasts.message(published ? 'Se muestra en el inicio' : 'Ya no se muestra en el inicio')
    } catch (error) {
      setNotice(toUserMessage(error, { audience: 'admin' }))
    } finally {
      void refresh()
      void queryClient.invalidateQueries({ queryKey: getGetAdminCollectionQueryKey(id) })
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    setFailure(undefined)
    try {
      await remove.mutateAsync({ id: deleting.id ?? '' })
      setDeleting(undefined)
      toasts.message('Colección eliminada')
      setTimeout(() => title.current?.focus(), 0)
    } catch (error) {
      setFailure(toUserMessage(error, { audience: 'admin' }))
    } finally {
      void refresh()
    }
  }

  const none = list.isSuccess && items.length === 0
  return (
    <>
      <title>Mangateca · Colecciones</title>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1
            ref={title}
            tabIndex={-1}
            className="text-[1.75rem] font-extrabold tracking-tight outline-none"
          >
            Colecciones
          </h1>
          <p aria-live="polite" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
            {!list.isSuccess
              ? ''
              : none
                ? 'Sin colecciones'
                : `${formatNumber(items.length)} ${items.length === 1 ? 'colección' : 'colecciones'} · ${formatNumber(onHome)} en el inicio`}
          </p>
        </div>
        <Button className="h-10 px-4" onClick={() => setDialog({})}>
          <Plus aria-hidden="true" />
          Nueva colección
        </Button>
      </div>

      {none ? (
        <div className="mx-auto mt-10 max-w-sm">
          <EmptyState variant="page" icon={PanelsTopLeft} title="Aún no hay colecciones">
            Agrupa productos con una imagen y un texto, y muéstralos en el inicio de la tienda.
          </EmptyState>
        </div>
      ) : (
        <>
          {notice && (
            <Alert
              tone="error"
              className="mt-4"
              action={
                <Button variant="ghost" size="sm" onClick={() => setNotice(undefined)}>
                  Cerrar
                </Button>
              }
            >
              {notice}
            </Alert>
          )}
          <DataTable
            label="Colecciones"
            query={list}
            isEmpty={false}
            noResults={{ title: '', hint: '' }}
            footer={null}
          >
            <ol role="list" className="divide-y">
              {items.map((item, index) => (
                <CollectionRow
                  key={item.id}
                  collection={item}
                  index={index}
                  last={index === items.length - 1}
                  busy={saving || changeStatus.isPending}
                  onMove={(direction) => void move(item.id ?? '', direction)}
                  onToggle={(published) => void toggle(item, published)}
                  onEdit={() => setDialog({ collection: item })}
                  onDelete={() => {
                    setFailure(undefined)
                    setDeleting(item)
                  }}
                />
              ))}
            </ol>
          </DataTable>
          <p className="mt-3 text-xs text-muted-foreground">
            El inicio muestra las colecciones activas en este orden. Una colección sin productos no
            se puede mostrar.
          </p>
        </>
      )}

      {dialog && (
        <CollectionDialog
          key={dialog.collection?.id}
          collection={dialog.collection}
          nextPosition={Math.max(0, ...items.map((item) => item.position ?? 0)) + 1}
          onClose={() => setDialog(undefined)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`¿Eliminar la colección «${deleting.title}»?`}
          description={`Su página deja de existir${deleting.status === 'PUBLISHED' ? ' y sale del inicio' : ''}. Los productos no se eliminan. No se puede deshacer.`}
          confirmLabel="Eliminar"
          busyLabel="Eliminando…"
          busy={remove.isPending}
          error={failure}
          onConfirm={() => void confirmDelete()}
          onClose={() => setDeleting(undefined)}
        />
      )}
    </>
  )
}
