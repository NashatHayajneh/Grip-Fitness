import { useEffect, useState } from 'react'
import { getActiveTrainers } from '../services/trainerService'

export default function TrainersPage() {
  const [trainers, setTrainers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    loadTrainers()
  }, [])

  async function loadTrainers() {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const data = await getActiveTrainers()
      setTrainers(data)
    } catch (error) {
      console.error('Trainers error:', error)
      setErrorMessage('Could not load trainers.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main>
      <section>
        <h1>Trainers</h1>

        <p>
          Meet the coaches behind Grip Fitness and find the right trainer for
          your goals.
        </p>
      </section>

      <section>
        <h2>Our Coaching Team</h2>

        {isLoading && <p>Loading trainers...</p>}

        {errorMessage && (
          <p role="alert">
            {errorMessage}
          </p>
        )}

        {!isLoading && !errorMessage && trainers.length === 0 && (
          <p>No trainers are currently available.</p>
        )}

        {!isLoading && trainers.length > 0 && (
          <div>
            {trainers.map((trainer) => (
              <article key={trainer.id}>
                {trainer.image_url && (
                  <img
                    src={trainer.image_url}
                    alt={`${trainer.name}, Grip Fitness trainer`}
                  />
                )}

                <h3>{trainer.name}</h3>

                {trainer.specialty && (
                  <p>
                    <strong>Specialty:</strong>{' '}
                    {trainer.specialty}
                  </p>
                )}

                {trainer.experience_years !== null && (
                  <p>
                    <strong>Experience:</strong>{' '}
                    {trainer.experience_years}{' '}
                    {trainer.experience_years === 1
                      ? 'year'
                      : 'years'}
                  </p>
                )}

                {trainer.bio && (
                  <p>{trainer.bio}</p>
                )}

                {trainer.instagram_url && (
                  <p>
                    <a
                      href={trainer.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Instagram
                    </a>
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