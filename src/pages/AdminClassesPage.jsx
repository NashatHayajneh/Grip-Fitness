import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const emptyClass = {
  name: '',
  description: '',
  day_of_week: 'Monday',
  start_time: '18:00',
  duration_minutes: 60,
  capacity: '',
  location: '',
  trainer_id: '',
  is_active: true,
  display_order: 0,
}

export default function AdminClassesPage() {
  const [classes, setClasses] = useState([])
  const [trainers, setTrainers] = useState([])
  const [newClass, setNewClass] = useState(emptyClass)

  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [savingClassId, setSavingClassId] = useState(null)

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setIsLoading(true)
    setErrorMessage('')

    const [
      { data: classesData, error: classesError },
      { data: trainersData, error: trainersError },
    ] = await Promise.all([
      supabase
        .from('classes')
        .select(`
          *,
          trainer:trainers (
            id,
            name,
            specialty
          )
        `)
        .order('display_order', { ascending: true }),

      supabase
        .from('trainers')
        .select('id, name, specialty, is_active')
        .order('display_order', { ascending: true }),
    ])

    if (classesError || trainersError) {
      console.error(classesError || trainersError)
      setErrorMessage('Could not load classes and trainers.')
      setIsLoading(false)
      return
    }

    setClasses(classesData ?? [])
    setTrainers(trainersData ?? [])
    setIsLoading(false)
  }

  function handleClassChange(classId, field, value) {
    setClasses((current) =>
      current.map((gymClass) =>
        gymClass.id === classId
          ? {
              ...gymClass,
              [field]: value,
            }
          : gymClass
      )
    )
  }

  function handleNewClassChange(field, value) {
    setNewClass((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleSave(gymClass) {
    setSavingClassId(gymClass.id)
    setErrorMessage('')
    setSuccessMessage('')

    if (!gymClass.name.trim()) {
      setErrorMessage('Class name is required.')
      setSavingClassId(null)
      return
    }

    const { error } = await supabase
      .from('classes')
      .update({
        name: gymClass.name.trim(),
        description: gymClass.description?.trim() || null,
        day_of_week: gymClass.day_of_week,
        start_time: gymClass.start_time,
        duration_minutes: Number(gymClass.duration_minutes),
        capacity:
          gymClass.capacity === '' || gymClass.capacity === null
            ? null
            : Number(gymClass.capacity),
        location: gymClass.location?.trim() || null,
        trainer_id: gymClass.trainer_id || null,
        is_active: Boolean(gymClass.is_active),
        display_order: Number(gymClass.display_order),
      })
      .eq('id', gymClass.id)

    setSavingClassId(null)

    if (error) {
      console.error(error)
      setErrorMessage(`Could not save ${gymClass.name}.`)
      return
    }

    const selectedTrainer =
      trainers.find(
        (trainer) => trainer.id === gymClass.trainer_id
      ) ?? null

    setClasses((current) =>
      current.map((item) =>
        item.id === gymClass.id
          ? {
              ...item,
              trainer: selectedTrainer,
            }
          : item
      )
    )

    setSuccessMessage(`${gymClass.name} saved successfully.`)
  }

  async function handleCreate(event) {
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')

    if (!newClass.name.trim()) {
      setErrorMessage('Class name is required.')
      return
    }

    setIsCreating(true)

    const { data, error } = await supabase
      .from('classes')
      .insert({
        name: newClass.name.trim(),
        description: newClass.description.trim() || null,
        day_of_week: newClass.day_of_week,
        start_time: newClass.start_time,
        duration_minutes: Number(newClass.duration_minutes),
        capacity:
          newClass.capacity === ''
            ? null
            : Number(newClass.capacity),
        location: newClass.location.trim() || null,
        trainer_id: newClass.trainer_id || null,
        is_active: Boolean(newClass.is_active),
        display_order: Number(newClass.display_order),
      })
      .select(`
        *,
        trainer:trainers (
          id,
          name,
          specialty
        )
      `)
      .single()

    setIsCreating(false)

    if (error) {
      console.error(error)
      setErrorMessage('Could not create class.')
      return
    }

    setClasses((current) =>
      [...current, data].sort(
        (a, b) => a.display_order - b.display_order
      )
    )

    setNewClass(emptyClass)
    setSuccessMessage(`${data.name} created successfully.`)
  }

  async function handleDelete(gymClass) {
    const confirmed = window.confirm(
      `Delete "${gymClass.name}"? This cannot be undone.`
    )

    if (!confirmed) {
      return
    }

    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('classes')
      .delete()
      .eq('id', gymClass.id)

    if (error) {
      console.error(error)
      setErrorMessage(`Could not delete ${gymClass.name}.`)
      return
    }

    setClasses((current) =>
      current.filter((item) => item.id !== gymClass.id)
    )

    setSuccessMessage(`${gymClass.name} deleted.`)
  }

  return (
    <main className="admin-shell">
      <section className="admin-topbar">
        <div>
          <p className="admin-eyebrow">Grip Fitness</p>

          <h1>Manage Classes</h1>

          <p className="admin-subtitle">
            Manage the public class schedule, trainers,
            capacity, locations, and availability.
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
            <h2>Add New Class</h2>

            <p>
              Create a new session for the public weekly schedule.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate}>
          <div className="admin-form-grid">
            <label>
              Class Name

              <input
                type="text"
                value={newClass.name}
                onChange={(event) =>
                  handleNewClassChange(
                    'name',
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              Day

              <select
                value={newClass.day_of_week}
                onChange={(event) =>
                  handleNewClassChange(
                    'day_of_week',
                    event.target.value
                  )
                }
              >
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </label>

            <label>
              Start Time

              <input
                type="time"
                value={newClass.start_time}
                onChange={(event) =>
                  handleNewClassChange(
                    'start_time',
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              Duration (minutes)

              <input
                type="number"
                min="1"
                value={newClass.duration_minutes}
                onChange={(event) =>
                  handleNewClassChange(
                    'duration_minutes',
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              Capacity

              <input
                type="number"
                min="1"
                value={newClass.capacity}
                onChange={(event) =>
                  handleNewClassChange(
                    'capacity',
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Location

              <input
                type="text"
                value={newClass.location}
                onChange={(event) =>
                  handleNewClassChange(
                    'location',
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Trainer

              <select
                value={newClass.trainer_id}
                onChange={(event) =>
                  handleNewClassChange(
                    'trainer_id',
                    event.target.value
                  )
                }
              >
                <option value="">
                  No trainer assigned
                </option>

                {trainers.map((trainer) => (
                  <option
                    key={trainer.id}
                    value={trainer.id}
                  >
                    {trainer.name}
                    {!trainer.is_active ? ' (Inactive)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Display Order

              <input
                type="number"
                min="0"
                value={newClass.display_order}
                onChange={(event) =>
                  handleNewClassChange(
                    'display_order',
                    event.target.value
                  )
                }
              />
            </label>
          </div>

          <label className="admin-description-field">
            Description

            <textarea
              rows="4"
              value={newClass.description}
              onChange={(event) =>
                handleNewClassChange(
                  'description',
                  event.target.value
                )
              }
            />
          </label>

          <label className="admin-active-toggle">
            <input
              type="checkbox"
              checked={newClass.is_active}
              onChange={(event) =>
                handleNewClassChange(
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
              : 'Create Class'}
          </button>
        </form>
      </section>

      <div style={{ height: '24px' }} />

      {isLoading && (
        <p className="admin-state-message">
          Loading classes...
        </p>
      )}

      {!isLoading && classes.length === 0 && (
        <p className="admin-state-message">
          No classes found.
        </p>
      )}

      {!isLoading && classes.length > 0 && (
        <section className="admin-plan-grid">
          {classes.map((gymClass) => (
            <article
              key={gymClass.id}
              className="admin-plan-card"
            >
              <div className="admin-plan-header">
                <div>
                  <h2>{gymClass.name}</h2>

                  <p>
                    {gymClass.day_of_week} ·{' '}
                    {gymClass.start_time}
                  </p>

                  <p>
                    Trainer:{' '}
                    {gymClass.trainer?.name ||
                      'Not assigned'}
                  </p>
                </div>

                <label className="admin-active-toggle">
                  <input
                    type="checkbox"
                    checked={gymClass.is_active}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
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
                  Class Name

                  <input
                    type="text"
                    value={gymClass.name}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'name',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Day

                  <select
                    value={gymClass.day_of_week}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'day_of_week',
                        event.target.value
                      )
                    }
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </label>

                <label>
                  Start Time

                  <input
                    type="time"
                    value={gymClass.start_time}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'start_time',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Duration (minutes)

                  <input
                    type="number"
                    min="1"
                    value={gymClass.duration_minutes}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'duration_minutes',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Capacity

                  <input
                    type="number"
                    min="1"
                    value={gymClass.capacity ?? ''}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'capacity',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Location

                  <input
                    type="text"
                    value={gymClass.location ?? ''}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'location',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Trainer

                  <select
                    value={gymClass.trainer_id ?? ''}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'trainer_id',
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      No trainer assigned
                    </option>

                    {trainers.map((trainer) => (
                      <option
                        key={trainer.id}
                        value={trainer.id}
                      >
                        {trainer.name}
                        {!trainer.is_active
                          ? ' (Inactive)'
                          : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Display Order

                  <input
                    type="number"
                    min="0"
                    value={gymClass.display_order}
                    onChange={(event) =>
                      handleClassChange(
                        gymClass.id,
                        'display_order',
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <label className="admin-description-field">
                Description

                <textarea
                  rows="4"
                  value={gymClass.description ?? ''}
                  onChange={(event) =>
                    handleClassChange(
                      gymClass.id,
                      'description',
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
                  onClick={() => handleSave(gymClass)}
                  disabled={
                    savingClassId === gymClass.id
                  }
                >
                  {savingClassId === gymClass.id
                    ? 'Saving...'
                    : 'Save Changes'}
                </button>

                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={() =>
                    handleDelete(gymClass)
                  }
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