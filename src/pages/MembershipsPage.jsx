import { useState } from 'react'
import { createMembershipInquiry } from '../services/membershipService'

export default function MembershipsPage() {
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
      <h1>Memberships</h1>

      <p>
        Interested in joining Grip Fitness? Send us your details and our team
        will contact you.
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
          >
            <option value="">
              Select a membership
            </option>

            <option value="Monthly">
              Monthly Membership
            </option>

            <option value="3 Months">
              3-Month Membership
            </option>

            <option value="6 Months">
              6-Month Membership
            </option>

            <option value="Annual">
              Annual Membership
            </option>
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
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Request Membership'}
        </button>
      </form>
    </main>
  )
}