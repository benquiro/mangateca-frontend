import { useQueryClient } from '@tanstack/react-query'

import {
  getAdminListAuthorsQueryKey,
  getAdminListGenresQueryKey,
  getAdminListPublishersQueryKey,
  useAdminCreateAuthor,
  useAdminCreateGenre,
  useAdminCreatePublisher,
  useAdminDeleteAuthor,
  useAdminDeleteGenre,
  useAdminDeletePublisher,
  useAdminListAuthors,
  useAdminListGenres,
  useAdminListPublishers,
  useAdminRenameAuthor,
  useAdminRenameGenre,
  useAdminRenamePublisher,
  useUpdateAuthorProfile,
  useUpdatePublisherProfile,
} from '@/shared/api/generated/endpoints/admin-classifications/admin-classifications'
import {
  getGetAuthorQueryKey,
  getGetPublisherQueryKey,
} from '@/shared/api/generated/endpoints/classifications/classifications'

export type ClassificationKind = 'genres' | 'authors' | 'publishers'
export const KINDS: readonly ClassificationKind[] = ['genres', 'authors', 'publishers']

/** The words of each kind: Spanish agrees in gender, so no sentence is built from one template. */
export const WORDS = {
  genres: {
    tab: 'Géneros',
    one: 'género',
    the: 'el',
    it: 'lo',
    a: 'un',
    none: 'Ningún',
    first: 'el primero',
    fresh: 'nuevo',
    newLabel: 'Nuevo género',
    created: 'Género creado',
    search: 'Buscar géneros',
    deleted: 'Género eliminado',
    subject: 'genre',
    productsParam: 'genreId',
  },
  authors: {
    tab: 'Autores',
    one: 'autor',
    the: 'el',
    it: 'lo',
    a: 'un',
    none: 'Ningún',
    first: 'el primero',
    fresh: 'nuevo',
    newLabel: 'Nuevo autor',
    created: 'Autor creado',
    search: 'Buscar autores',
    deleted: 'Autor eliminado',
    subject: 'author',
    productsParam: 'authorId',
  },
  publishers: {
    tab: 'Editoriales',
    one: 'editorial',
    the: 'la',
    it: 'la',
    a: 'una',
    none: 'Ninguna',
    first: 'la primera',
    fresh: 'nueva',
    newLabel: 'Nueva editorial',
    created: 'Editorial creada',
    search: 'Buscar editoriales',
    deleted: 'Editorial eliminada',
    subject: 'publisher',
    productsParam: 'publisherId',
  },
} as const satisfies Record<ClassificationKind, Record<string, string>>

const LISTS = {
  genres: useAdminListGenres,
  authors: useAdminListAuthors,
  publishers: useAdminListPublishers,
}
const KEYS = {
  genres: getAdminListGenresQueryKey,
  authors: getAdminListAuthorsQueryKey,
  publishers: getAdminListPublishersQueryKey,
}

/**
 * The list of one kind. The three generated hooks are the same `useQuery` underneath, so the
 * hook order does not change with `kind`; the component that calls this is still keyed by it.
 */
export const useClassificationList = (kind: ClassificationKind) =>
  LISTS[kind] as typeof useAdminListGenres

/**
 * Deletes one genre, author or publisher. Whatever the answer, the lists of that kind (the page
 * and the tab counts share the key prefix) are read again: a success changed them and a conflict
 * (`classification-in-use`) means the screen was out of date. The error still reaches the caller.
 */
export function useDeleteClassification(kind: ClassificationKind) {
  const queryClient = useQueryClient()
  const genre = useAdminDeleteGenre()
  const author = useAdminDeleteAuthor()
  const publisher = useAdminDeletePublisher()
  const mutation = { genres: genre, authors: author, publishers: publisher }[kind]

  return {
    busy: mutation.isPending,
    remove: async (id: string) => {
      try {
        await mutation.mutateAsync({ id })
      } finally {
        void queryClient.invalidateQueries({ queryKey: KEYS[kind]() })
      }
    },
  }
}

/** What the profile of an author (`biography`) or a publisher (`description`) holds. */
export interface ProfileFields {
  about: string | null
  imageUrl: string | null
}

/**
 * The calls that save one genre, author or publisher: create, rename and, for authors and
 * publishers, the profile. Each one reads the lists of that kind again whatever the answer (a
 * saved step changed them), and the profile also drops the public page it was read from. The
 * error still reaches the dialog, which tells which step failed.
 */
export function useSaveClassification(kind: ClassificationKind) {
  const queryClient = useQueryClient()
  const create = {
    genres: useAdminCreateGenre(),
    authors: useAdminCreateAuthor(),
    publishers: useAdminCreatePublisher(),
  }[kind]
  const rename = {
    genres: useAdminRenameGenre(),
    authors: useAdminRenameAuthor(),
    publishers: useAdminRenamePublisher(),
  }[kind]
  const author = useUpdateAuthorProfile()
  const publisher = useUpdatePublisherProfile()

  const refresh = () => void queryClient.invalidateQueries({ queryKey: KEYS[kind]() })

  return {
    busy: create.isPending || rename.isPending || author.isPending || publisher.isPending,
    create: async (name: string) => {
      try {
        return (await create.mutateAsync({ data: { name } })).id ?? ''
      } finally {
        refresh()
      }
    },
    rename: async (id: string, name: string) => {
      try {
        await rename.mutateAsync({ id, data: { name } })
      } finally {
        refresh()
      }
    },
    /** `null` clears a field; the API clears whatever is left out, so both are always sent. */
    saveProfile: async (id: string, { about, imageUrl }: ProfileFields) => {
      try {
        if (kind === 'publishers')
          await publisher.mutateAsync({ id, data: { description: about, imageUrl } })
        else await author.mutateAsync({ id, data: { biography: about, imageUrl } })
      } finally {
        void queryClient.invalidateQueries({
          queryKey: kind === 'publishers' ? getGetPublisherQueryKey(id) : getGetAuthorQueryKey(id),
        })
      }
    },
  }
}
