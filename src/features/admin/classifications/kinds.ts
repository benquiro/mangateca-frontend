import { useQueryClient } from '@tanstack/react-query'

import {
  getAdminListAuthorsQueryKey,
  getAdminListGenresQueryKey,
  getAdminListPublishersQueryKey,
  useAdminDeleteAuthor,
  useAdminDeleteGenre,
  useAdminDeletePublisher,
  useAdminListAuthors,
  useAdminListGenres,
  useAdminListPublishers,
} from '@/shared/api/generated/endpoints/admin-classifications/admin-classifications'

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
    fresh: 'nuevo',
    newLabel: 'Nuevo género',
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
    fresh: 'nuevo',
    newLabel: 'Nuevo autor',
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
    fresh: 'nueva',
    newLabel: 'Nueva editorial',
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
