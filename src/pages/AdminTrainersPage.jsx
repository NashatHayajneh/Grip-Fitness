import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const emptyTrainer = {
  name: '',
  specialty: '',
  bio: '',
  experience_years: '',
  image_url: '',
  instagram_url: '',
  is_active: true,
  display_order: 0,
}

export default function AdminTrainersPage() {
  const [trainers, setTrainers] = useState([])
  const [newTrainer, setNewTrainer] = useState(emptyTrainer)

  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [savingTrainerId, setSavingTrainerId] = useState(null)

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    loadTrainers()
  }, [])

  async function loadTrainers() {
    setIsLoading(true)
    setErrorMessage('')

    const { data, error } = await supabase
      .from('trainers')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) {
      console.error(error)
      setErrorMessage('Could not load trainers.')
      setIsLoading(false)
      return
    }

    setTrainers(data ?? [])
    setIsLoading(false)
  }

  function handleTrainerChange(trainerId, field, value) {
    setTrainers((current) =>
      current.map((trainer) =>
        trainer.id === trainerId
          ? {
              ...trainer,
              [field]: value,
            }
          : trainer
      )
    )
  }

  function handleNewTrainerChange(field, value) {
    setNewTrainer((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleSave(trainer) {
    setSavingTrainerId(trainer.id)
    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('trainers')
      .update({
        name: trainer.name.trim(),
        specialty: trainer.specialty?.trim() || null,
        bio: trainer.bio?.trim() || null,
        experience_years:
          trainer.experience_years === '' ||
          trainer.experience_years === null
            ? null
            : Number(trainer.experience_years),
        image_url: trainer.image_url?.trim() || null,
        instagram_url: trainer.instagram_url?.trim() || null,
        is_active: Boolean(trainer.is_active),
        display_order: Number(trainer.display_order),
      })
      .eq('id', trainer.id)

    setSavingTrainerId(null)

    if (error) {
      console.error(error)
      setErrorMessage(`Could not save ${trainer.name}.`)
      return
    }

    setSuccessMessage(`${trainer.name} saved successfully.`)
  }

  async function handleCreate(event) {
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')

    if (!newTrainer.name.trim()) {
      setErrorMessage('Trainer name is required.')
      return
    }

    setIsCreating(true)

    const { data, error } = await supabase
      .from('trainers')
      .insert({
        name: newTrainer.name.trim(),
        specialty: newTrainer.specialty.trim() || null,
        bio: newTrainer.bio.trim() || null,
        experience_years:
          newTrainer.experience_years === ''
            ? null
            : Number(newTrainer.experience_years),
        image_url: newTrainer.image_url.trim() || null,
        instagram_url: newTrainer.instagram_url.trim() || null,
        is_active: Boolean(newTrainer.is_active),
        display_order: Number(newTrainer.display_order),
      })
      .select()
      .single()

    setIsCreating(false)

    if (error) {
      console.error(error)
      setErrorMessage('Could not create trainer.')
      return
    }

    setTrainers((current) =>
      [...current, data].sort(
        (a, b) => a.display_order - b.display_order
      )
    )

    setNewTrainer(emptyTrainer)
    setSuccessMessage(`${data.name} created successfully.`)
  }

  async function handleDelete(trainer) {
    const confirmed = window.confirm(
      `Delete "${trainer.name}"? This cannot be undone.`
    )

    if (!confirmed) {
      return
    }

    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('trainers')
      .delete()
      .eq('id', trainer.id)

    if (error) {
      console.error(error)
      setErrorMessage(`Could not delete ${trainer.name}.`)
      return
    }

    setTrainers((current) =>
      current.filter((item) => item.id !== trainer.id)
    )

    setSuccessMessage(`${trainer.name} deleted.`)
  }

  return (
    <main className="admin-shell">
      <section className="admin-topbar">
        <div>
          <p className="admin-eyebrow">Grip Fitness</p>
          <h1>Manage Trainers</h1>
          <p className="admin-subtitle">
            Manage the public coaching team, specialties,
            experience, bios, social profiles, and availability.
          </p>
        </div>

        <a
          href="/admin"
          className="admin-secondary-button"
        >
          Back to Dashboard
        </a>
      </section>

      {errorMessage && (
        <p
          className="admin-state-message admin-error"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {successMessage && (
        <p
          className="admin-state-message"
          role="status"
        >
          {successMessage}
        </p>
      )}

      <section className="admin-plan-card">
        <div className="admin-plan-header">
          <div>
            <h2>Add New Trainer</h2>
            <p>
              Add a trainer to the Grip Fitness coaching team.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate}>
          <div className="admin-form-grid">
            <label>
              Trainer Name
              <input
                type="text"
                value={newTrainer.name}
                onChange={(event) =>
                  handleNewTrainerChange(
                    'name',
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              Specialty
              <input
                type="text"
                value={newTrainer.specialty}
                onChange={(event) =>
                  handleNewTrainerChange(
                    'specialty',
                    event.target.value
                  )
                }
                placeholder="Strength & Conditioning"
              />
            </label>

            <label>
              Experience (years)
              <input
                type="number"
                min="0"
                value={newTrainer.experience_years}
                onChange={(event) =>
                  handleNewTrainerChange(
                    'experience_years',
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Display Order
              <input
                type="number"
                min="0"
                value={newTrainer.display_order}
                onChange={(event) =>
                  handleNewTrainerChange(
                    'display_order',
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Image URL
              <input
                type="url"
                value={newTrainer.image_url}
                onChange={(event) =>
                  handleNewTrainerChange(
                    'image_url',
                    event.target.value
                  )
                }
                placeholder="https://..."
              />
            </label>

            <label>
              Instagram URL
              <input
                type="url"
                value={newTrainer.instagram_url}
                onChange={(event) =>
                  handleNewTrainerChange(
                    'instagram_url',
                    event.target.value
                  )
                }
                placeholder="https://instagram.com/..."
              />
            </label>
          </div>

          <label className="admin-description-field">
            Bio
            <textarea
              rows="5"
              value={newTrainer.bio}
              onChange={(event) =>
                handleNewTrainerChange(
                  'bio',
                  event.target.value
                )
              }
            />
          </label>

          <label className="admin-active-toggle">
            <input
              type="checkbox"
              checked={newTrainer.is_active}
              onChange={(event) =>
                handleNewTrainerChange(
                  'is_active',
                  event.target.checked
                )
              }
            />

            Active
          </label>

          <button
            type="submit"
            className="admin-primary-button"
            disabled={isCreating}
          >
            {isCreating
              ? 'Creating...'
              : 'Create Trainer'}
          </button>
        </form>
      </section>

      <div style={{ height: '24px' }} />

      {isLoading && (
        <p className="admin-state-message">
          Loading trainers...
        </p>
      )}

      {!isLoading && trainers.length === 0 && (
        <p className="admin-state-message">
          No trainers found.
        </p>
      )}

      {!isLoading && trainers.length > 0 && (
        <section className="admin-plan-grid">
          {trainers.map((trainer) => (
            <article
              key={trainer.id}
              className="admin-plan-card"
            >
              <div className="admin-plan-header">
                <div>
                  <h2>{trainer.name}</h2>

                  <p>
                    {trainer.specialty || 'No specialty set'}
                  </p>
                </div>

                <label className="admin-active-toggle">
                  <input
                    type="checkbox"
                    checked={trainer.is_active}
                    onChange={(event) =>
                      handleTrainerChange(
                        trainer.id,
                        'is_active',
                        event.target.checked
                      )
                    }
                  />

                  Active
                </label>
              </div>

              <div className="admin-form-grid">
                <label>
                  Trainer Name
                  <input
                    type="text"
                    value={trainer.name}
                    onChange={(event) =>
                      handleTrainerChange(
                        trainer.id,
                        'name',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Specialty
                  <input
                    type="text"
                    value={trainer.specialty ?? ''}
                    onChange={(event) =>
                      handleTrainerChange(
                        trainer.id,
                        'specialty',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Experience (years)
                  <input
                    type="number"
                    min="0"
                    value={trainer.experience_years ?? ''}
                    onChange={(event) =>
                      handleTrainerChange(
                        trainer.id,
                        'experience_years',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Display Order
                  <input
                    type="number"
                    min="0"
                    value={trainer.display_order}
                    onChange={(event) =>
                      handleTrainerChange(
                        trainer.id,
                        'display_order',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Image URL
                  <input
                    type="url"
                    value={trainer.image_url ?? ''}
                    onChange={(event) =>
                      handleTrainerChange(
                        trainer.id,
                        'image_url',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Instagram URL
                  <input
                    type="url"
                    value={trainer.instagram_url ?? ''}
                    onChange={(event) =>
                      handleTrainerChange(
                        trainer.id,
                        'instagram_url',
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <label className="admin-description-field">
                Bio
                <textarea
                  rows="5"
                  value={trainer.bio ?? ''}
                  onChange={(event) =>
                    handleTrainerChange(
                      trainer.id,
                      'bio',
                      event.target.value
                    )
                  }
                />
              </label>

              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  marginTop: '20px',
                }}
              >
                <button
                  type="button"
                  className="admin-primary-button"
                  style={{ marginTop: 0 }}
                  onClick={() => handleSave(trainer)}
                  disabled={
                    savingTrainerId === trainer.id
                  }
                >
                  {savingTrainerId === trainer.id
                    ? 'Saving...'
                    : 'Save Changes'}
                </button>

                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={() => handleDelete(trainer)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}