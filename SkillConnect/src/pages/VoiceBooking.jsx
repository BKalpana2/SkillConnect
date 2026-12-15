import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API_URL from '../services/api'
import './VoiceBooking.css'

function VoiceBooking() {
  const { id } = useParams()
  const navigate = useNavigate()
  const recognitionRef = useRef(null)

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [language, setLanguage] = useState('en-IN')
  const [listening, setListening] = useState(false)
  const [confirmationListening, setConfirmationListening] = useState(false)
  const [voiceMessage, setVoiceMessage] = useState('')

  const [formData, setFormData] = useState({
    address: '',
    bookingDate: '',
    bookingTime: '',
    requirements: ''
  })

  const today = new Date()

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  // Fetch professional details
  useEffect(() => {
    const fetchProvider = async () => {
      try {
        const response = await fetch(`${API_URL}/providers/${id}`)

        if (!response.ok) {
          throw new Error('Professional not found.')
        }

        const data = await response.json()
        setProvider(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProvider()

    return () => {
      recognitionRef.current?.abort()
      window.speechSynthesis?.cancel()
    }
  }, [id])

  // Handle manual form changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // Convert spoken date into YYYY-MM-DD
  const parseSpokenDate = (transcript) => {
    const text = transcript.toLowerCase()

    const numericDate = text.match(
      /\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/
    )

    if (numericDate) {
      const day = Number(numericDate[1])
      const month = Number(numericDate[2])
      const year = Number(numericDate[3])

      const date = new Date(year, month - 1, day)

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      }
    }

    let parsedDate = null

    if (text.includes('day after tomorrow')) {
      parsedDate = new Date()
      parsedDate.setDate(parsedDate.getDate() + 2)
    } else if (
      text.includes('tomorrow') ||
      text.includes('कल')
    ) {
      parsedDate = new Date()
      parsedDate.setDate(parsedDate.getDate() + 1)
    } else {
      const match = text.match(
        /(\d{1,2})\s+([a-z]+)\s+(\d{4})/i
      )

      if (match) {
        parsedDate = new Date(
          `${match[2]} ${match[1]}, ${match[3]}`
        )
      }
    }

    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      return ''
    }

    return [
      parsedDate.getFullYear(),
      String(parsedDate.getMonth() + 1).padStart(2, '0'),
      String(parsedDate.getDate()).padStart(2, '0')
    ].join('-')
  }

  // Convert spoken time into 24-hour format
  const parseSpokenTime = (transcript) => {
    const text = transcript.toLowerCase()

    const match = text.match(
      /\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b/i
    )

    if (match) {
      let hours = Number(match[1])
      const minutes = Number(match[2] || 0)
      const period = match[3].replace(/\./g, '').toLowerCase()

      if (hours < 1 || hours > 12 || minutes > 59) {
        return ''
      }

      if (period === 'pm' && hours !== 12) hours += 12
      if (period === 'am' && hours === 12) hours = 0

      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
    }

    if (/दस\s*बजे/.test(text)) {
      return '10:00'
    }

    return ''
  }

  // Extract booking details from one voice recording
  const extractDetails = (transcript) => {
    const text = transcript.trim()

    const addressMatch = text.match(
      /(?:address|location|पता)\s*(?:is|है)?\s*(.+?)(?=\s*(?:date|दिनांक|तारीख|time|समय))/i
    )

    const requirementsMatch = text.match(
      /(?:requirements?|work|काम|आवश्यकता)\s*(.+)$/i
    )

    const afterTime = text.match(
      /(?:time|समय)\s*(?:is|है)?\s*(?:at\s*)?(?:\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)|दस\s*बजे)?\s*(.*)$/i
    )

    return {
      address: addressMatch?.[1]?.trim() || '',
      bookingDate: parseSpokenDate(text),
      bookingTime: parseSpokenTime(text),
      requirements:
        requirementsMatch?.[1]?.trim() ||
        afterTime?.[1]?.trim() ||
        ''
    }
  }

  // Speak text using browser speech synthesis
  const speak = (text) => {
    if (!('speechSynthesis' in window)) {
      setVoiceMessage('Speech output is not supported in this browser.')
      return
    }

    const synth = window.speechSynthesis

    synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)

    utterance.lang = language
    utterance.rate = 0.8
    utterance.pitch = 1
    utterance.volume = 1

    const voices = synth.getVoices()

    const selectedVoice =
      voices.find(voice =>
        voice.lang.toLowerCase() === language.toLowerCase()
      ) ||
      voices.find(voice =>
        voice.lang.toLowerCase().startsWith(language.slice(0, 2))
      )

    if (selectedVoice) {
      utterance.voice = selectedVoice
    }

    utterance.onstart = () => {
      setVoiceMessage('Playing audio...')
    }

    utterance.onend = () => {
      setVoiceMessage('Audio completed.')
    }

    utterance.onerror = (event) => {
      console.error('Speech error:', event.error)
      setVoiceMessage('Unable to play audio. Please check browser audio settings.')
    }

    synth.resume()
    synth.speak(utterance)
  }

  // Announce successful booking
  useEffect(() => {
    if (!success) return

    const timer = setTimeout(() => {
      speak(
        language === 'hi-IN'
          ? 'आपकी बुकिंग सफलतापूर्वक दर्ज हो गई है।'
          : 'Your booking has been submitted successfully.'
      )
    }, 700)

    return () => clearTimeout(timer)
  }, [success, language])

  // Start one-microphone voice booking
  const startVoiceBooking = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceMessage(
        'Speech recognition is not supported. Please use Google Chrome.'
      )
      return
    }

    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }

    const recognition = new SpeechRecognition()

    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false
    recognition.maxAlternatives = 5

    recognitionRef.current = recognition

    recognition.onstart = () => {
      setListening(true)
      setVoiceMessage(
        language === 'hi-IN'
          ? 'सुन रहा हूँ। कृपया अपनी बुकिंग की जानकारी बताएं।'
          : 'Listening. Please speak your booking details.'
      )
    }

    recognition.onresult = (event) => {
      const alternatives = Array.from(event.results[0])
        .map(result => result.transcript)

      const transcript = alternatives.reduce((longest, current) =>
        current.length > longest.length ? current : longest
      )

      console.log('Voice transcript:', transcript)

      const details = extractDetails(transcript)

      setFormData(previous => ({
        ...previous,
        address: details.address || previous.address,
        bookingDate: details.bookingDate || previous.bookingDate,
        bookingTime: details.bookingTime || previous.bookingTime,
        requirements: details.requirements || previous.requirements
      }))

      const detected = []

      if (details.address) detected.push('Address')
      if (details.bookingDate) detected.push('Date')
      if (details.bookingTime) detected.push('Time')
      if (details.requirements) detected.push('Requirements')

      setVoiceMessage(
        detected.length
          ? `Recognized: ${detected.join(', ')}. Please check your details below.`
          : `Heard: "${transcript}". Please enter or correct the details manually.`
      )
    }

    recognition.onerror = (event) => {
      setListening(false)

      if (event.error === 'not-allowed') {
        setVoiceMessage('Please allow microphone permission.')
      } else if (event.error === 'no-speech') {
        setVoiceMessage('No speech detected. Please try again.')
      } else {
        setVoiceMessage(`Voice recognition error: ${event.error}`)
      }
    }

    recognition.onend = () => {
      setListening(false)
    }

    try {
      recognition.start()
    } catch {
      setListening(false)
      setVoiceMessage('Unable to start microphone. Please try again.')
    }
  }

  // Generate booking summary
  const getBookingSummary = () => {
    if (language === 'hi-IN') {
      return `कृपया अपनी बुकिंग की पुष्टि करें।
प्रोफेशनल: ${provider?.name}।
सेवा: ${provider?.category}।
ग्राहक: ${loggedInUser?.name}।
मोबाइल नंबर: ${loggedInUser?.phone}।
पता: ${formData.address}।
तारीख: ${formData.bookingDate}।
समय: ${formData.bookingTime}।
काम: ${formData.requirements || 'कोई अतिरिक्त आवश्यकता नहीं है'}।`
    }

    return `Please confirm your booking.
Professional: ${provider?.name}.
Service: ${provider?.category}.
Customer: ${loggedInUser?.name}.
Mobile number: ${loggedInUser?.phone}.
Address: ${formData.address}.
Date: ${formData.bookingDate}.
Time: ${formData.bookingTime}.
Requirements: ${formData.requirements || 'No additional requirements'}.`
  }

  // Read booking summary
  const readBookingSummary = () => {
    setVoiceMessage('Reading your booking summary.')
    speak(getBookingSummary())
  }

  // Validate booking
  const validateForm = () => {
    if (
      localStorage.getItem('isLoggedIn') !== 'true' ||
      !loggedInUser?.id
    ) {
      setMessage('Please login before booking.')
      return false
    }

    if (loggedInUser.role && loggedInUser.role !== 'customer') {
      setMessage('Only customers can book services.')
      return false
    }

    if (!/^[6-9][0-9]{9}$/.test(String(loggedInUser.phone || ''))) {
      setMessage('Your registered mobile number is invalid.')
      return false
    }

    if (formData.address.trim().length < 10) {
      setMessage('Please enter your complete service address.')
      return false
    }

    if (!formData.bookingDate || formData.bookingDate < minDate) {
      setMessage('Please select a valid booking date.')
      return false
    }

    if (!formData.bookingTime) {
      setMessage('Please select a booking time.')
      return false
    }

    if (!provider) {
      setMessage('Professional information is unavailable.')
      return false
    }

    return true
  }

  // Submit booking
  const submitBooking = async () => {
    setMessage('')

    if (!validateForm()) return

    setSubmitting(true)

    try {
      const bookingData = {
        customerName: loggedInUser.name.trim(),
        mobile: String(loggedInUser.phone).trim(),

        ...formData,
        address: formData.address.trim(),
        requirements: formData.requirements.trim(),

        userId: loggedInUser.id,
        userName: loggedInUser.name,
        userEmail: loggedInUser.email,

        providerId: provider.id,
        providerName: provider.name,
        category: provider.category,
        price: provider.price || 0,

        status: 'Pending',
        createdAt: new Date().toISOString()
      }

      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingData)
      })

      if (!response.ok) {
        throw new Error('Booking failed. Please try again.')
      }

      setSuccess(true)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Confirm booking using voice
  const startConfirmationListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceMessage('Speech recognition is not supported.')
      return
    }

    if (!validateForm()) return

    window.speechSynthesis?.cancel()

    const recognition = new SpeechRecognition()

    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false

    recognitionRef.current = recognition

    recognition.onstart = () => {
      setConfirmationListening(true)
      setVoiceMessage(
        language === 'hi-IN'
          ? 'कृपया हाँ या नहीं कहें।'
          : 'Listening. Say Yes to confirm or No to cancel.'
      )
    }

    recognition.onresult = (event) => {
      const answer = event.results[0][0].transcript
        .toLowerCase()
        .trim()

      console.log('Confirmation answer:', answer)

      const confirmWords = ['yes', 'confirm', 'हाँ', 'हां']
      const cancelWords = ['no', 'cancel', 'नहीं']

      if (confirmWords.some(word => answer.includes(word))) {
        setVoiceMessage('Booking confirmed. Submitting...')
        submitBooking()
      } else if (cancelWords.some(word => answer.includes(word))) {
        setVoiceMessage('Booking not submitted. You can edit your details.')

        speak(
          language === 'hi-IN'
            ? 'आपकी बुकिंग रद्द कर दी गई है।'
            : 'Your booking was not submitted.'
        )
      } else {
        setVoiceMessage('I could not understand. Please try again.')

        speak(
          language === 'hi-IN'
            ? 'कृपया फिर से बोलें।'
            : 'Sorry, I could not understand. Please try again.'
        )
      }
    }

    recognition.onerror = (event) => {
      setConfirmationListening(false)
      setVoiceMessage(`Voice recognition error: ${event.error}`)
    }

    recognition.onend = () => {
      setConfirmationListening(false)
    }

    // Start microphone after speaking instructions
    const startRecognition = () => {
      try {
        recognition.start()
      } catch {
        setConfirmationListening(false)
        setVoiceMessage('Unable to start microphone. Please try again.')
      }
    }

    setConfirmationListening(true)

    const prompt = new SpeechSynthesisUtterance(
      language === 'hi-IN'
        ? 'बुकिंग की पुष्टि करने के लिए हाँ कहें। रद्द करने के लिए नहीं कहें।'
        : 'Please say Yes to confirm your booking, or No to cancel.'
    )

    prompt.lang = language
    prompt.rate = 0.8
    prompt.pitch = 1
    prompt.volume = 1

    prompt.onend = startRecognition
    prompt.onerror = startRecognition

    window.speechSynthesis.speak(prompt)
  }

  // Loading screen
  if (loading) {
    return (
      <div className="voice-booking-page container text-center py-5">
        <div className="spinner-border text-primary" />
        <p className="mt-3">Loading booking details...</p>
      </div>
    )
  }

  // Error screen
  if (error) {
    return (
      <div className="voice-booking-page container text-center py-5">
        <h3>{error}</h3>

        <button
          className="btn btn-primary"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    )
  }

  // Successful booking screen
  if (success) {
    return (
      <section className="voice-booking-page container">
        <div className="success-card text-center">
          <i className="bi bi-check-circle-fill success-icon" />

          <h2 className="fw-bold mt-3">
            Booking Successful!
          </h2>

          <p className="text-secondary">
            Your booking request has been submitted successfully.
          </p>

          <button
            className="btn btn-primary mt-3 me-2"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>

          <button
            className="btn btn-outline-primary mt-3"
            onClick={() => navigate('/bookings')}
          >
            My Bookings
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="voice-booking-page container py-5">

      {/* Page Heading */}
      <div className="text-center mb-4 voice-heading">
        <span className="voice-label">
          VOICE BOOKING
        </span>

        <h2 className="fw-bold mt-3">
          Book Your Service Using Your Voice
        </h2>

        <p>
          Speak your booking details naturally. We will fill the form for you.
        </p>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">

          {/* Selected Professional */}
          <div className="card professional-card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="professional-icon">
                  <i className="bi bi-person-workspace" />
                </div>

                <div>
                  <h5 className="fw-bold mb-1">
                    Selected Professional
                  </h5>
                  <p className="text-secondary mb-0 small">
                    Your chosen service provider
                  </p>
                </div>
              </div>

              <h5 className="fw-bold">
                {provider?.name}
              </h5>

              <p className="text-primary mb-1">
                {provider?.category}
              </p>

              <p className="text-secondary mb-1">
                {provider?.experience} Years Experience
              </p>

              <h5 className="fw-bold mb-0">
                Service Price: ₹{provider?.price}
              </h5>
            </div>
          </div>

          {/* Voice Assistant */}
          <div className="card voice-assistant-card border-0 shadow rounded-4 mb-4">
            <div className="card-body p-4 text-center">

              <div className="voice-mic-circle">
                <i className="bi bi-mic-fill" />
              </div>

              <h4 className="fw-bold">
                Voice Booking Assistant
              </h4>

              <p className="text-secondary">
                Select your language and speak all your booking details in one go.
              </p>

              {/* Language Selection */}
              <div className="d-flex justify-content-center gap-2 mb-4 flex-wrap">

                <button
                  type="button"
                  className={`btn language-btn ${
                    language === 'en-IN'
                      ? 'btn-primary'
                      : 'btn-outline-primary'
                  }`}
                  onClick={() => setLanguage('en-IN')}
                  disabled={listening || confirmationListening}
                >
                  English
                </button>

                <button
                  type="button"
                  className={`btn language-btn ${
                    language === 'hi-IN'
                      ? 'btn-primary'
                      : 'btn-outline-primary'
                  }`}
                  onClick={() => setLanguage('hi-IN')}
                  disabled={listening || confirmationListening}
                >
                  हिन्दी
                </button>

              </div>

              {/* Voice Examples */}
              <div className="voice-example text-start mb-4">
                <strong>
                  <i className="bi bi-lightbulb me-2" />
                  English Example
                </strong>

                <p className="mb-3 mt-2">
                  Address Kukatpally Hyderabad, date 15 December 2026,
                  time 10 AM, requirements fan repair.
                </p>

                <hr />

                <strong>Hindi Example</strong>

                <p className="mb-0 mt-2">
                  पता Kukatpally Hyderabad, तारीख 15 December 2026,
                  समय 10 AM, काम fan repair.
                </p>
              </div>

              {/* Start Voice Booking */}
              <button
                type="button"
                className={`btn start-voice-btn ${
                  listening ? 'btn-danger' : 'btn-primary'
                }`}
                onClick={startVoiceBooking}
                disabled={submitting || confirmationListening}
              >
                <i
                  className={`bi ${
                    listening ? 'bi-stop-circle-fill' : 'bi-mic-fill'
                  } me-2`}
                />

                {listening ? 'Stop Listening' : 'Start Voice Booking'}
              </button>

              {/* Voice Status */}
              <div
                className="voice-status mt-3 mb-0"
                role="status"
                aria-live="polite"
              >
                {voiceMessage || 'Tap the microphone and speak your details.'}
              </div>

            </div>
          </div>

          {/* Booking Details */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">

              <div className="booking-form-heading">
                <h4 className="fw-bold mb-1">
                  Review Your Booking Details
                </h4>

                {/* <p className="text-secondary mb-0">
                  Check and edit the details before confirming.
                </p> */}
              </div>

              {message && (
                <div className="alert alert-danger">
                  {message}
                </div>
              )}

              {/* Customer Name */}
              <div className="mb-3">
                <label className="form-label">
                  Customer Name
                </label>

                <input
                  className="form-control bg-light"
                  value={loggedInUser?.name || ''}
                  readOnly
                />
              </div>

              {/* Mobile Number */}
              <div className="mb-3">
                <label className="form-label">
                  Mobile Number
                </label>

                <input
                  className="form-control bg-light"
                  value={loggedInUser?.phone || ''}
                  readOnly
                />
              </div>

              {/* Address */}
              <div className="mb-3">
                <label className="form-label">
                  Service Address *
                </label>

                <textarea
                  name="address"
                  className="form-control"
                  rows="3"
                  placeholder="Your complete service address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Date and Time */}
              <div className="row">

                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    Booking Date *
                  </label>

                  <input
                    type="date"
                    name="bookingDate"
                    className="form-control"
                    value={formData.bookingDate}
                    onChange={handleChange}
                    min={minDate}
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    Booking Time *
                  </label>

                  <input
                    type="time"
                    name="bookingTime"
                    className="form-control"
                    value={formData.bookingTime}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              {/* Requirements */}
              <div className="mb-4">
                <label className="form-label">
                  Additional Requirements
                </label>

                <textarea
                  name="requirements"
                  className="form-control"
                  rows="3"
                  placeholder="Describe the work you need"
                  value={formData.requirements}
                  onChange={handleChange}
                />
              </div>

              {/* Confirmation */}
              <div className="confirmation-box">

                <h5 className="fw-bold">
                  <i className="bi bi-clipboard-check text-primary me-2" />
                  Confirm Your Booking
                </h5>

                <button
                  type="button"
                  className="btn btn-outline-primary rounded-pill me-2 mb-2"
                  onClick={readBookingSummary}
                  disabled={listening || confirmationListening}
                >
                  <i className="bi bi-volume-up-fill me-2" />
                  Read Booking Summary
                </button>

                <button
                  type="button"
                  className="btn btn-outline-success rounded-pill mb-2"
                  onClick={startConfirmationListening}
                  disabled={submitting || listening || confirmationListening}
                >
                  <i className="bi bi-mic-fill me-2" />

                  {confirmationListening
                    ? 'Listening...'
                    : 'Confirm by Voice'}
                </button>

              </div>


              {/* Change Booking Method */}
              <button
                type="button"
                className="btn btn-outline-secondary w-100 mt-2"
                onClick={() => navigate(`/book/${id}`)}
              >
                Change Booking Method
              </button>

            </div>
          </div>

        </div>
      </div>

    </section>
  )
}

export default VoiceBooking