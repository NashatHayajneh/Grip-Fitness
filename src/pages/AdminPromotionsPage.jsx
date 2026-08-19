import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState([])
  const [plans, setPlans] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [savingPromotionId, setSavingPromotionId] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setIsLoading(true)
    setErrorMessage('')

    const [
      { data: promotionsData, error: promotionsError },
      { data: plansData, error: plansError },
    ] = await Promise.all([
      supabase
        .from('promotions')
        .select('*')
        .order('display_order', { ascending: true }),
      supabase
        .from('membership_plans')
        .select('id, name')
        .order('display_order', { ascending: true }),
    ])

    if (promotionsError || plansError) {
      console.error(promotionsError || plansError)
      setErrorMessage('Could not load promotions.')
      setIsLoading(false)
      return
    }

    setPromotions(promotionsData ?? [])
    setPlans(plansData ?? [])
    setIsLoading(false)
  }

  function handleFieldChange(promotionId, field, value) {
    setPromotions((current) =>
      current.map((promotion) =>
        promotion.id === promotionId
          ? {
              ...promotion,
              [field]: value,
            }
          : promotion
      )
    )
  }

  async function handleSave(promotion) {
    setSavingPromotionId(promotion.id)
    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('promotions')
      .update({
        title: promotion.title,
        description: promotion.description || null,
        membership_plan_id: promotion.membership_plan_id,
        promo_price_per_person: Number(
          promotion.promo_price_per_person
        ),
        minimum_people: Number(promotion.minimum_people),
        is_active: Boolean(promotion.is_active),
        start_date: promotion.start_date || null,
        end_date: promotion.end_date || null,
        display_order: Number(promotion.display_order),
      })
      .eq('id', promotion.id)

    setSavingPromotionId(null)

    if (error) {
      console.error(error)
      setErrorMessage(`Could not save ${promotion.title}.`)
      return
    }

    setSuccessMessage(`${promotion.title} saved successfully.`)
  }

  function getPlanName(planId) {
    return (
      plans.find((plan) => plan.id === planId)?.name ||
      'Unknown plan'
    )
  }

  return (
    <main className="admin-shell">
      <section className="admin-topbar">
        <div>
          <p className="admin-eyebrow">Grip Fitness</p>
          <h1>Manage Promotions</h1>
          <p className="admin-subtitle">
            Update promotional pricing, linked membership plans,
            availability, and display order.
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
          Loading promotions...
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

      {!isLoading && promotions.length === 0 && (
        <p className="admin-state-message">
          No promotions found.
        </p>
      )}

      {!isLoading && promotions.length > 0 && (
        <section className="admin-plan-grid">
          {promotions.map((promotion) => (
            <article
              key={promotion.id}
              className="admin-plan-card"
            >
              <div className="admin-plan-header">
                <div>
                  <h2>{promotion.title}</h2>
                  <p>
                    {getPlanName(
                      promotion.membership_plan_id
                    )}
                  </p>
                </div>

                <label className="admin-active-toggle">
                  <input
                    type="checkbox"
                    checked={promotion.is_active}
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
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
                  Promotion Title
                  <input
                    type="text"
                    value={promotion.title}
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
                        'title',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Membership Plan
                  <select
                    value={
                      promotion.membership_plan_id
                    }
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
                        'membership_plan_id',
                        event.target.value
                      )
                    }
                  >
                    {plans.map((plan) => (
                      <option
                        key={plan.id}
                        value={plan.id}
                      >
                        {plan.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Promo Price Per Person (JOD)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      promotion.promo_price_per_person
                    }
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
                        'promo_price_per_person',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Minimum People
                  <input
                    type="number"
                    min="1"
                    value={
                      promotion.minimum_people
                    }
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
                        'minimum_people',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Start Date
                  <input
                    type="date"
                    value={
                      promotion.start_date || ''
                    }
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
                        'start_date',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  End Date
                  <input
                    type="date"
                    value={
                      promotion.end_date || ''
                    }
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
                        'end_date',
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
                    value={promotion.display_order}
                    onChange={(event) =>
                      handleFieldChange(
                        promotion.id,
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
                  value={
                    promotion.description || ''
                  }
                  onChange={(event) =>
                    handleFieldChange(
                      promotion.id,
                      'description',
                      event.target.value
                    )
                  }
                />
              </label>

              <button
                type="button"
                className="admin-primary-button"
                onClick={() =>
                  handleSave(promotion)
                }
                disabled={
                  savingPromotionId === promotion.id
                }
              >
                {savingPromotionId === promotion.id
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