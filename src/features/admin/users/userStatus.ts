import { useQueryClient } from '@tanstack/react-query'

import {
  getAdminGetUserQueryKey,
  getAdminListUsersQueryKey,
  useAdminChangeUserStatus,
} from '@/shared/api/generated/endpoints/admin-users/admin-users'
import type { AdminUserDetailResponse } from '@/shared/api/generated/model'

/**
 * Blocks or enables an account. The API answers with the updated account, which replaces what the
 * page shows; the lists and counts that include it are read again. `ENABLED` also lifts a
 * temporary lock.
 */
export function useUserStatus(user: AdminUserDetailResponse) {
  const queryClient = useQueryClient()
  const mutation = useAdminChangeUserStatus()

  async function change(status: 'ENABLED' | 'BLOCKED') {
    const updated = await mutation.mutateAsync({ userId: user.id, data: { status } })
    queryClient.setQueryData(getAdminGetUserQueryKey(user.id), updated)
    void queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() })
  }

  return { change, busy: mutation.isPending }
}
