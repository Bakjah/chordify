import { useCallback, useEffect, useState } from 'react'
import AdminTable from '../../components/admin/AdminTable.jsx'
import PageShell from '../../components/layout/PageShell.jsx'
import { getErrorMessage } from '../../services/api.js'
import { adminService } from '../../services/adminService.js'

const COLUMNS = [
  { key: 'username', label: 'USERNAME' },
  { key: 'email', label: 'EMAIL' },
  { key: 'role', label: 'ROLE' },
  { key: 'verification', label: 'VERIFICATION' },
  { key: 'joined', label: 'JOINED' },
  { key: 'status', label: 'STATUS' },
]

function formatMonth(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export default function AdminManageUsersPage() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await adminService.listUsers()
      setUsers(data || [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Daftar pengguna tidak dapat dimuat.'))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleActive = async (id, active) => {
    try {
      await adminService.setUserActive(id, active)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Status pengguna tidak dapat diubah.'))
    }
  }

  const rows = users.map((user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    verification: user.verification,
    joined: formatMonth(user.joined),
    status: user.status,
  }))

  return (
    <PageShell>
      <div className="mt-6 pb-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Manage Users
        </h1>
        {error && <p className="mt-3 text-[13px] text-[#ef4444]">{error}</p>}
        <AdminTable
          columns={COLUMNS}
          rows={rows}
          searchPlaceholder="Search manage users..."
          renderActions={(row) => (
            <button
              type="button"
              onClick={() => toggleActive(row.id, row.status !== 'ACTIVE')}
              className={`rounded-[6px] px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                row.status === 'ACTIVE'
                  ? 'bg-[#ef4444]/15 text-[#ef4444] hover:bg-[#ef4444]/25'
                  : 'bg-app-accent/15 text-app-accent hover:bg-app-accent/25'
              }`}
            >
              {row.status === 'ACTIVE' ? 'DEACTIVATE' : 'ACTIVATE'}
            </button>
          )}
        />
      </div>
    </PageShell>
  )
}
