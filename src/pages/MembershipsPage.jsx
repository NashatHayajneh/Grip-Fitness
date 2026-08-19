import { useEffect, useState } from 'react'
import { createMembershipInquiry } from '../services/membershipService'
import { getActiveMembershipPlans } from '../services/membershipPlanService'
import { getActivePromotions } from '../services/promotionService'

export default function MembershipsPage() {
  const [plans, setPlans] = useState([])
  const [promotions, setPromotions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [plansError, setPlansError] = useState('')

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    membershipPlan: '',
    notes: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    loadMembershipContent()
  }, [])

  async function loadMembershipContent() {
    setIsLoading(true)
    setPlansError('')

    try {
      const [plansData, promotionsData] = await Promise.all([
        getActiveMembershipPlans(),
        getActivePromotions(),
      ])

      setPlans(plansData)
      setPromotions(promotionsData)
    } catch (error) {
      console.error('Membership content error:', error)
      setPlansError('Could not load membership information.')
    } finally {
      setIsLoading(false)
    }
  }

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setSuccessMessage('')
    setErrorMessage('')

    if (
      !formData.fullName.trim() ||
      !formData.phone.trim() ||
      !formData.membershipPlan
    ) {
      setErrorMessage('Please complete all required fields.')
      return
    }

    try {
      setIsSubmitting(true)

      await createMembershipInquiry(formData)

      setSuccessMessage(
        'Your membership inquiry has been submitted successfully.'
      )

      setFormData({
        fullName: '',
        phone: '',
        email: '',
        membershipPlan: '',
        notes: '',
      })
    } catch (error) {
      console.error('Membership inquiry error:', error)

      setErrorMessage(
        'Something went wrong while submitting your inquiry. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function getPromotionsForPlan(planId) {
    return promotions.filter(
      (promotion) => promotion.membership_plan_id === planId
    )
  }

  return (
    <main>
      <section>
        <h1>Memberships</h1>

        <p>
          Choose the membership plan that fits your training goals.
        </p>
      </section>

      <section>
        <h2>Membership Plans</h2>

        {isLoading && <p>Loading membership plans...</p>}

        {plansError && (
          <p role="alert">
            {plansError}
          </p>
        )}

        {!isLoading && !plansError && plans.length === 0 && (
          <p>No membership plans are currently available.</p>
        )}

        {!isLoading && plans.length > 0 && (
          <div>
            {plans.map((plan) => {
              const paidFreezes = Math.max(
                0,
                plan.freeze_limit - plan.free_freezes
              )

              const planPromotions = getPromotionsForPlan(plan.id)

              return (
                <article key={plan.id}>
                  <h3>{plan.name}</h3>

                  <p>
                    <strong>
                      {Number(plan.price).toFixed(0)} JOD
                    </strong>
                  </p>

                  <p>{plan.description}</p>

                  {planPromotions.length > 0 && (
                    <div>
                      {planPromotions.map((promotion) => (
                        <div key={promotion.id}>
                          <p>
                            <strong>{promotion.title}</strong>
                          </p>

                          <p>{promotion.description}</p>

                          <p>
                            Promo price:{' '}
                            <strong>
                              {Number(
                                promotion.promo_price_per_person
                              ).toFixed(0)}{' '}
                              JOD per person
                            </strong>
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {plan.freeze_limit > 0 ? (
                    <div>
                      <p>
                        <strong>
                          {plan.freeze_limit} freeze
                          {plan.freeze_limit > 1 ? 's' : ''}
                        </strong>{' '}
                        available during this membership.
                      </p>

                      <p>
                        {plan.free_freezes} free freeze
                        {plan.free_freezes !== 1 ? 's' : ''}.
                      </p>

                      {paidFreezes > 0 && (
                        <p>
                          {paidFreezes} additional freeze
                          {paidFreezes !== 1 ? 's' : ''}{' '}
                          available for{' '}
                          {Number(
                            plan.paid_freeze_price
                          ).toFixed(0)}{' '}
                          JOD each.
                        </p>
                      )}

                      <p>
                        Each freeze must be between{' '}
                        {plan.min_freeze_days} and{' '}
                        {plan.max_freeze_days} days.
                      </p>
                    </div>
                  ) : (
                    <p>
                      Subscription freezing is not available for this plan.
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section>
        <h2>Interested in joining?</h2>

        <p>
          Send us your details and the Grip Fitness team will contact you.
        </p>

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="fullName">
              Full Name *
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="phone">
              Phone Number *
            </label>

            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="membershipPlan">
              Membership Plan *
            </label>

            <select
              id="membershipPlan"
              name="membershipPlan"
              value={formData.membershipPlan}
              onChange={handleChange}
              required
              disabled={isLoading || plans.length === 0}
            >
              <option value="">
                Select a membership
              </option>

              {plans.map((plan) => (
                <option
                  key={plan.id}
                  value={plan.name}
                >
                  {plan.name} — {Number(plan.price).toFixed(0)} JOD
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="notes">
              Notes
            </label>

            <textarea
              id="notes"
              name="notes"
              rows="4"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Anything you'd like our team to know?"
            />
          </div>

          {errorMessage && (
            <p role="alert">
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p role="status">
              {successMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || isLoading}
          >
            {isSubmitting
              ? 'Submitting...'
              : 'Request Membership'}
          </button>
        </form>
      </section>
    </main>
  )
}