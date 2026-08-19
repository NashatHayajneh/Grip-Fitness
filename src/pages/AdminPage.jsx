import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'

export default function AdminPage() {
  const navigate = useNavigate()

  const [inquiries, setInquiries] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    checkSessionAndLoad()
  }, [])

  async function checkSessionAndLoad() {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      navigate('/admin/login')
      return
    }

    await loadInquiries()
  }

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

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/admin/login')
  }

  return (
    <main>
      <header>
        <h1>Grip Fitness Admin</h1>

        <button onClick={handleLogout}>
          Sign Out
        </button>
      </header>

      <section>
        <h2>Membership Inquiries</h2>

        {isLoading && <p>Loading inquiries...</p>}

        {errorMessage && (
          <p role="alert">
            {errorMessage}
          </p>
        )}

        {!isLoading && !errorMessage && inquiries.length === 0 && (
          <p>No membership inquiries yet.</p>
        )}

        {!isLoading && inquiries.length > 0 && (
          <div>
            {inquiries.map((inquiry) => (
              <article key={inquiry.id}>
                <h3>{inquiry.full_name}</h3>

                <p>
                  <strong>Phone:</strong> {inquiry.phone}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {inquiry.email || 'Not provided'}
                </p>

                <p>
                  <strong>Plan:</strong>{' '}
                  {inquiry.membership_plan}
                </p>

                <div>
                  <strong>Status:</strong>{' '}

                  <select
                    value={inquiry.status}
                    onChange={(event) =>
                      handleStatusChange(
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
                </div>

                <p>
                  <strong>Notes:</strong>{' '}
                  {inquiry.notes || 'None'}
                </p>

                <p>
                  <strong>Submitted:</strong>{' '}
                  {new Date(inquiry.created_at).toLocaleString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}