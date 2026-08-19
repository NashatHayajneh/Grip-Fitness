import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'

export default function AdminPage() {
  const navigate = useNavigate()

  const [inquiries, setInquiries] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    loadInquiries()
  }, [])

  async function loadInquiries() {
    setIsLoading(true)
    setErrorMessage('')

    const { data, error } = await supabase
      .from('membership_inquiries')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      setErrorMessage('Could not load membership inquiries.')
      setIsLoading(false)
      return
    }

    setInquiries(data ?? [])
    setIsLoading(false)
  }

  async function handleStatusChange(id, newStatus) {
    const { error } = await supabase
      .from('membership_inquiries')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      console.error(error)
      setErrorMessage('Could not update inquiry status.')
      return
    }

    setInquiries((current) =>
      current.map((inquiry) =>
        inquiry.id === id
          ? { ...inquiry, status: newStatus }
          : inquiry
      )
    )
  }

  async function handleAdminNotesSave(id, adminNotes) {
    const { error } = await supabase
      .from('membership_inquiries')
      .update({ admin_notes: adminNotes || null })
      .eq('id', id)

    if (error) {
      console.error(error)
      setErrorMessage('Could not save admin notes.')
      return
    }

    setInquiries((current) =>
      current.map((inquiry) =>
        inquiry.id === id
          ? { ...inquiry, admin_notes: adminNotes }
          : inquiry
      )
    )
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/admin/login')
  }

  const stats = useMemo(() => {
    return {
      total: inquiries.length,
      new: inquiries.filter((inquiry) => inquiry.status === 'new').length,
      contacted: inquiries.filter(
        (inquiry) => inquiry.status === 'contacted'
      ).length,
      joined: inquiries.filter((inquiry) => inquiry.status === 'joined').length,
    }
  }, [inquiries])

  const filteredInquiries = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    return inquiries.filter((inquiry) => {
      const matchesSearch =
        !normalizedSearch ||
        inquiry.full_name.toLowerCase().includes(normalizedSearch) ||
        inquiry.phone.toLowerCase().includes(normalizedSearch) ||
        (inquiry.email || '').toLowerCase().includes(normalizedSearch)

      const matchesStatus =
        statusFilter === 'all' || inquiry.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [inquiries, searchTerm, statusFilter])

  return (
    <main className="admin-shell">
      <section className="admin-topbar">
        <div>
          <p className="admin-eyebrow">Grip Fitness</p>

          <h1>Membership Dashboard</h1>

          <p className="admin-subtitle">
            Manage incoming membership inquiries and track their progress.
          </p>
        </div>

        <button
          className="admin-secondary-button"
          onClick={handleLogout}
        >
          Sign Out
        </button>
      </section>

      <section className="admin-stats">
        <article className="admin-stat-card">
          <span>Total inquiries</span>
          <strong>{stats.total}</strong>
        </article>

        <article className="admin-stat-card">
          <span>New</span>
          <strong>{stats.new}</strong>
        </article>

        <article className="admin-stat-card">
          <span>Contacted</span>
          <strong>{stats.contacted}</strong>
        </article>

        <article className="admin-stat-card">
          <span>Joined</span>
          <strong>{stats.joined}</strong>
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2>Membership Inquiries</h2>
            <p>{filteredInquiries.length} result(s)</p>
          </div>

          <div className="admin-filters">
            <input
              type="search"
              placeholder="Search name, phone, email..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="joined">Joined</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {isLoading && (
          <p className="admin-state-message">
            Loading inquiries...
          </p>
        )}

        {errorMessage && (
          <p
            className="admin-state-message admin-error"
            role="alert"
          >
            {errorMessage}
          </p>
        )}

        {!isLoading &&
          !errorMessage &&
          filteredInquiries.length === 0 && (
            <p className="admin-state-message">
              No matching inquiries found.
            </p>
          )}

        {!isLoading && filteredInquiries.length > 0 && (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Customer Notes</th>
                  <th>Admin Notes</th>
                </tr>
              </thead>

              <tbody>
                {filteredInquiries.map((inquiry) => (
                  <InquiryRow
                    key={inquiry.id}
                    inquiry={inquiry}
                    onStatusChange={handleStatusChange}
                    onAdminNotesSave={handleAdminNotesSave}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

function InquiryRow({
  inquiry,
  onStatusChange,
  onAdminNotesSave,
}) {
  const [adminNotes, setAdminNotes] = useState(
    inquiry.admin_notes || ''
  )

  const [isSavingNotes, setIsSavingNotes] = useState(false)
  const [notesSaved, setNotesSaved] = useState(false)

  async function handleSaveNotes() {
    setIsSavingNotes(true)
    setNotesSaved(false)

    await onAdminNotesSave(
      inquiry.id,
      adminNotes.trim()
    )

    setIsSavingNotes(false)
    setNotesSaved(true)

    setTimeout(() => {
      setNotesSaved(false)
    }, 2000)
  }

  return (
    <tr>
      <td>
        <strong>{inquiry.full_name}</strong>
      </td>

      <td>
        <div className="admin-contact-cell">
          <span>{inquiry.phone}</span>
          <small>{inquiry.email || 'No email'}</small>
        </div>
      </td>

      <td>
        {inquiry.membership_plan}
      </td>

      <td>
        <select
          className={`admin-status admin-status-${inquiry.status}`}
          value={inquiry.status}
          onChange={(event) =>
            onStatusChange(
              inquiry.id,
              event.target.value
            )
          }
        >
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="joined">Joined</option>
          <option value="closed">Closed</option>
        </select>
      </td>

      <td>
        {new Date(
          inquiry.created_at
        ).toLocaleString()}
      </td>

      <td>
        {inquiry.notes || '—'}
      </td>

      <td>
        <div className="admin-notes-cell">
          <textarea
            value={adminNotes}
            onChange={(event) =>
              setAdminNotes(event.target.value)
            }
            placeholder="Add private staff notes..."
            rows="3"
          />

          <div className="admin-notes-actions">
            <button
              type="button"
              onClick={handleSaveNotes}
              disabled={isSavingNotes}
            >
              {isSavingNotes
                ? 'Saving...'
                : 'Save Notes'}
            </button>

            {notesSaved && (
              <small>
                Saved
              </small>
            )}
          </div>
        </div>
      </td>
    </tr>
  )
}