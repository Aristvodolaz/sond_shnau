export type RequestStatus = 'new' | 'in_progress' | 'done'

export interface AdoptionRequest {
  id: number
  applicant_name: string
  phone: string
  email: string | null
  message: string | null
  preferred_channel: string
  status: RequestStatus
  created_at: string
  dog_name: string | null
  dog_slug: string | null
}

/** One shared list for the requests page and the counter in the admin menu */
export const useAdminRequests = () => useFetch<AdoptionRequest[]>('/api/admin/requests', { key: 'admin-requests' })
