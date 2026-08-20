import { useEffect, useState } from 'react'
import { getActiveClasses } from '../services/classService'

export default function ClassesPage() {
  const [classes, setClasses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    loadClasses()
  }, [])

  async function loadClasses() {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const data = await getActiveClasses()
      setClasses(data)
    } catch (error) {
      console.error('Classes error:', error)
      setErrorMessage('Could not load classes.')
    } finally {
      setIsLoading(false)
    }
  }

  function formatTime(time) {
    if (!time) return ''

    const [hours, minutes] = time.split(':')
    const date = new Date()

    date.setHours(Number(hours))
    date.setMinutes(Number(minutes))

    return date.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return (
    <main>
      <section>
        <h1>Classes</h1>

        <p>
          Explore Grip Fitness group classes and find a session that fits your
          schedule.
        </p>
      </section>

      <section>
        <h2>Weekly Schedule</h2>

        {isLoading && <p>Loading classes...</p>}

        {errorMessage && (
          <p role="alert">
            {errorMessage}
          </p>
        )}

        {!isLoading && !errorMessage && classes.length === 0 && (
          <p>No classes are currently available.</p>
        )}

        {!isLoading && classes.length > 0 && (
          <div>
            {classes.map((gymClass) => (
              <article key={gymClass.id}>
                <p>
                  <strong>{gymClass.day_of_week}</strong>
                </p>

                <h3>{gymClass.name}</h3>

                {gymClass.description && (
                  <p>{gymClass.description}</p>
                )}

                <p>
                  <strong>Time:</strong>{' '}
                  {formatTime(gymClass.start_time)}
                </p>

                <p>
                  <strong>Duration:</strong>{' '}
                  {gymClass.duration_minutes} minutes
                </p>

                {gymClass.trainer && (
                  <p>
                    <strong>Trainer:</strong>{' '}
                    {gymClass.trainer.name}
                  </p>
                )}

                {gymClass.location && (
                  <p>
                    <strong>Location:</strong>{' '}
                    {gymClass.location}
                  </p>
                )}

                {gymClass.capacity && (
                  <p>
                    <strong>Capacity:</strong>{' '}
                    {gymClass.capacity} people
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}