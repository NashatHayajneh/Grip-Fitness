import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

export default function AdminMembershipPlansPage() {
  const [plans, setPlans] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [savingPlanId, setSavingPlanId] = useState(null)

  useEffect(() => {
    loadPlans()
  }, [])

  async function loadPlans() {
    setIsLoading(true)
    setErrorMessage('')

    const { data, error } = await supabase
      .from('membership_plans')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) {
      console.error(error)
      setErrorMessage('Could not load membership plans.')
      setIsLoading(false)
      return
    }

    setPlans(data ?? [])
    setIsLoading(false)
  }

  function handleFieldChange(planId, field, value) {
    setPlans((current) =>
      current.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              [field]: value,
            }
          : plan
      )
    )
  }

  async function handleSave(plan) {
    setSavingPlanId(plan.id)
    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('membership_plans')
      .update({
        name: plan.name,
        price: Number(plan.price),
        duration_months: Number(plan.duration_months),
        description: plan.description || null,
        is_active: Boolean(plan.is_active),
        display_order: Number(plan.display_order),
        freeze_limit: Number(plan.freeze_limit),
        free_freezes: Number(plan.free_freezes),
        paid_freeze_price: Number(plan.paid_freeze_price),
        min_freeze_days: Number(plan.min_freeze_days),
        max_freeze_days: Number(plan.max_freeze_days),
      })
      .eq('id', plan.id)

    setSavingPlanId(null)

    if (error) {
      console.error(error)
      setErrorMessage(`Could not save ${plan.name}.`)
      return
    }

    setSuccessMessage(`${plan.name} saved successfully.`)
  }

  return (
    <main className="admin-shell">
      <section className="admin-topbar">
        <div>
          <p className="admin-eyebrow">Grip Fitness</p>
          <h1>Manage Membership Plans</h1>
          <p className="admin-subtitle">
            Update pricing, freeze rules, availability, and display order.
          </p>
        </div>

        <a
          href="/admin"
          className="admin-secondary-button"
        >
          Back to Dashboard
        </a>
      </section>

      {isLoading && (
        <p className="admin-state-message">
          Loading membership plans...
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

      {successMessage && (
        <p
          className="admin-state-message"
          role="status"
        >
          {successMessage}
        </p>
      )}

      {!isLoading && plans.length === 0 && (
        <p className="admin-state-message">
          No membership plans found.
        </p>
      )}

      {!isLoading && plans.length > 0 && (
        <section className="admin-plan-grid">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="admin-plan-card"
            >
              <div className="admin-plan-header">
                <div>
                  <h2>{plan.name}</h2>
                  <p>
                    {plan.is_active ? 'Active' : 'Inactive'}
                  </p>
                </div>

                <label className="admin-active-toggle">
                  <input
                    type="checkbox"
                    checked={plan.is_active}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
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
                  Plan Name
                  <input
                    type="text"
                    value={plan.name}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'name',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Price (JOD)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={plan.price}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'price',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Duration (months)
                  <input
                    type="number"
                    min="1"
                    value={plan.duration_months}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'duration_months',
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
                    value={plan.display_order}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'display_order',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Freeze Limit
                  <input
                    type="number"
                    min="0"
                    value={plan.freeze_limit}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'freeze_limit',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Free Freezes
                  <input
                    type="number"
                    min="0"
                    value={plan.free_freezes}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'free_freezes',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Paid Freeze Price (JOD)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={plan.paid_freeze_price}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'paid_freeze_price',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Minimum Freeze Days
                  <input
                    type="number"
                    min="1"
                    value={plan.min_freeze_days}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'min_freeze_days',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Maximum Freeze Days
                  <input
                    type="number"
                    min="1"
                    value={plan.max_freeze_days}
                    onChange={(event) =>
                      handleFieldChange(
                        plan.id,
                        'max_freeze_days',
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
                  value={plan.description || ''}
                  onChange={(event) =>
                    handleFieldChange(
                      plan.id,
                      'description',
                      event.target.value
                    )
                  }
                />
              </label>

              <button
                type="button"
                className="admin-primary-button"
                onClick={() => handleSave(plan)}
                disabled={savingPlanId === plan.id}
              >
                {savingPlanId === plan.id
                  ? 'Saving...'
                  : 'Save Changes'}
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}