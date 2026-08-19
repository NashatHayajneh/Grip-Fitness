import { useEffect, useState } from 'react'
import { createMembershipInquiry } from '../services/membershipService'
import { getActiveMembershipPlans } from '../services/membershipPlanService'

export default function MembershipsPage() {
  const [plans, setPlans] = useState([])
  const [isLoadingPlans, setIsLoadingPlans] = useState(true)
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
    loadPlans()
  }, [])

  async function loadPlans() {
    setIsLoadingPlans(true)
    setPlansError('')

    try {
      const data = await getActiveMembershipPlans()
      setPlans(data)
    } catch (error) {
      console.error('Membership plans error:', error)
      setPlansError('Could not load membership plans.')
    } finally {
      setIsLoadingPlans(false)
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

        {isLoadingPlans && <p>Loading membership plans...</p>}

        {plansError && (
          <p role="alert">
            {plansError}
          </p>
        )}

        {!isLoadingPlans && !plansError && plans.length === 0 && (
          <p>No membership plans are currently available.</p>
        )}

        {!isLoadingPlans && plans.length > 0 && (
          <div>
            {plans.map((plan) => {
              const paidFreezes =
                Math.max(
                  0,
                  plan.freeze_limit - plan.free_freezes
                )

              return (
                <article key={plan.id}>
                  <h3>{plan.name}</h3>

                  <p>
                    <strong>
                      {Number(plan.price).toFixed(0)} JOD
                    </strong>
                  </p>

                  <p>{plan.description}</p>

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
                          {Number(plan.paid_freeze_price).toFixed(0)} JOD each.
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
              disabled={isLoadingPlans || plans.length === 0}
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
            disabled={isSubmitting || isLoadingPlans}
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