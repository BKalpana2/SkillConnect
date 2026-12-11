import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function Booking() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [success, setSuccess] = useState(false)

  const [language, setLanguage] = useState('en-IN')
  const [listeningField, setListeningField] = useState('')
  const [voiceMessage, setVoiceMessage] = useState('')
  const [confirmationListening, setConfirmationListening] = useState(false)

  const recognitionRef = useRef(null)

  const [formData, setFormData] = useState({
    customerName: '',
    mobile: '',
    address: '',
    bookingDate: '',
    bookingTime: '',
    requirements: ''
  })

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const today = new Date()
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  const languages = [
    { name: 'English', code: 'en-IN' },
    { name: 'తెలుగు', code: 'te-IN' },
    { name: 'हिन्दी', code: 'hi-IN' }
  ]

  useEffect(() => {
    fetch(`${API_URL}/providers/${id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Professional not found')
        }
        return response.json()
      })
      .then(data => {
        setProvider(data)
        setLoading(false)
      })
      .catch(fetchError => {
        setError(fetchError.message)
        setLoading(false)
      })

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [id])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const speak = (text) => {
    if (!('speechSynthesis' in window)) {
      setVoiceMessage('Text-to-speech is not supported in this browser.')
      return
    }

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language
    utterance.rate = 0.9
    window.speechSynthesis.speak(utterance)
  }

  const getFieldPrompt = (field) => {
    const prompts = {
      'en-IN': {
        customerName: 'Please say your full name.',
        mobile: 'Please say your 10 digit mobile number.',
        address: 'Please say your complete service address.',
        bookingDate: 'Please say your preferred booking date. For example, 15 December 2026.',
        bookingTime: 'Please say your preferred time. For example, 10 AM or 10:30 AM.',
        requirements: 'Please describe what work you need the professional to do.'
      },
      'te-IN': {
        customerName: 'దయచేసి మీ పూర్తి పేరు చెప్పండి.',
        mobile: 'దయచేసి మీ పది అంకెల మొబైల్ నంబర్ చెప్పండి.',
        address: 'దయచేసి మీ పూర్తి సర్వీస్ చిరునామా చెప్పండి.',
        bookingDate: 'దయచేసి బుకింగ్ తేదీ చెప్పండి. ఉదాహరణకు, 15 డిసెంబర్ 2026.',
        bookingTime: 'దయచేసి మీకు కావలసిన సమయం చెప్పండి. ఉదాహరణకు, ఉదయం 10 గంటలు.',
        requirements: 'మీకు ఏ పని కావాలో వివరంగా చెప్పండి.'
      },
      'hi-IN': {
        customerName: 'कृपया अपना पूरा नाम बताइए।',
        mobile: 'कृपया अपना दस अंकों का मोबाइल नंबर बताइए।',
        address: 'कृपया सेवा का पूरा पता बताइए।',
        bookingDate: 'कृपया बुकिंग की तारीख बताइए। उदाहरण के लिए, 15 दिसंबर 2026।',
        bookingTime: 'कृपया अपना पसंदीदा समय बताइए। उदाहरण के लिए, सुबह 10 बजे।',
        requirements: 'कृपया बताइए कि आपको कौन सा काम करवाना है।'
      }
    }

    return prompts[language][field]
  }

  const parseSpokenDate = (spokenText) => {
    const text = spokenText.trim().toLowerCase()

    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return text
    }

    const numericDate = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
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

    const tomorrowWords = ['tomorrow', 'రేపు', 'कल']
    const dayAfterWords = ['day after tomorrow', 'ఎల్లుండి', 'परसों']

    let parsedDate = null

    if (dayAfterWords.some(word => text.includes(word))) {
      parsedDate = new Date()
      parsedDate.setDate(parsedDate.getDate() + 2)
    } else if (tomorrowWords.some(word => text.includes(word))) {
      parsedDate = new Date()
      parsedDate.setDate(parsedDate.getDate() + 1)
    } else {
      const match = text.match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/i)
      if (match) {
        parsedDate = new Date(`${match[2]} ${match[1]}, ${match[3]}`)
      } else {
        parsedDate = new Date(spokenText)
      }
    }

    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      return ''
    }

    const year = parsedDate.getFullYear()
    const month = String(parsedDate.getMonth() + 1).padStart(2, '0')
    const day = String(parsedDate.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const parseSpokenTime = (spokenText) => {
    const text = spokenText.toLowerCase()
    const match = text.match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/i)

    if (!match) {
      return ''
    }

    let hours = Number(match[1])
    const minutes = Number(match[2] || 0)
    const meridiem = (match[3] || '').replace(/\./g, '').toLowerCase()

    if (hours > 23 || minutes > 59) {
      return ''
    }

    if (meridiem === 'pm' && hours < 12) hours += 12
    if (meridiem === 'am' && hours === 12) hours = 0

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  }

  const applyRecognizedValue = (field, spokenText) => {
    let value = spokenText.trim()

    if (field === 'mobile') {
      value = value.replace(/\D/g, '')
      if (value.length > 10) value = value.slice(-10)
    }

    if (field === 'bookingDate') {
      const parsedDate = parseSpokenDate(spokenText)
      if (!parsedDate) {
        setVoiceMessage('I could not understand the date. Please say it like 15 December 2026, or select it using the calendar.')
        return
      }
      value = parsedDate
    }

    if (field === 'bookingTime') {
      const parsedTime = parseSpokenTime(spokenText)
      if (!parsedTime) {
        setVoiceMessage('I could not understand the time. Please say a time like 10 AM or 10:30 AM, or select it manually.')
        return
      }
      value = parsedTime
    }

    setFormData(previous => ({
      ...previous,
      [field]: value
    }))

    setVoiceMessage(`Captured ${field === 'customerName' ? 'name' : field === 'mobile' ? 'mobile number' : field === 'address' ? 'address' : field === 'bookingDate' ? 'date' : field === 'bookingTime' ? 'time' : 'requirements'}: ${value}`)
  }

  const startFieldListening = (field) => {
    setMessage('')
    setVoiceMessage('')

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceMessage('Speech recognition is not supported. Please use Google Chrome or fill in the field manually.')
      return
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort()
    }

    const recognition = new SpeechRecognition()
    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false
    recognition.maxAlternatives = 3

    recognition.onstart = () => {
      setListeningField(field)
      speak(getFieldPrompt(field))
    }

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript
      applyRecognizedValue(field, spokenText)
    }

    recognition.onerror = (event) => {
      setListeningField('')
      if (event.error === 'not-allowed') {
        setVoiceMessage('Please allow microphone access in your browser.')
      } else if (event.error === 'no-speech') {
        setVoiceMessage('No speech detected. Please try again.')
      } else {
        setVoiceMessage('Voice recognition failed. Please try again or enter the value manually.')
      }
    }

    recognition.onend = () => {
      setListeningField('')
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
    } catch {
      setListeningField('')
      setVoiceMessage('Unable to start the microphone. Please try again.')
    }
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setListeningField('')
    setConfirmationListening(false)
  }

  const getBookingSummary = () => {
    return `Please confirm your booking. Professional: ${provider?.name}. Service: ${provider?.category}. Customer name: ${formData.customerName}. Mobile number: ${formData.mobile}. Address: ${formData.address}. Booking date: ${formData.bookingDate}. Booking time: ${formData.bookingTime}. Requirements: ${formData.requirements || 'No additional requirements'}.`
  }

  const readBookingSummary = () => {
    if (!provider) return
    speak(getBookingSummary())
    setVoiceMessage('Listen to the booking summary. You can then confirm or edit the details.')
  }

  const validateForm = () => {
    if (
      localStorage.getItem('isLoggedIn') !== 'true' ||
      !loggedInUser ||
      !loggedInUser.id
    ) {
      setMessage('Please login before booking a service.')
      setMessageType('danger')
      return false
    }

    if (loggedInUser.role && loggedInUser.role !== 'customer') {
      setMessage('Only customer accounts can create service bookings.')
      setMessageType('danger')
      return false
    }

    if (formData.customerName.trim().length < 3) {
      setMessage('Customer name must contain at least 3 characters.')
      setMessageType('danger')
      return false
    }

    if (!/^[6-9][0-9]{9}$/.test(formData.mobile.trim())) {
      setMessage('Enter a valid 10-digit mobile number starting with 6–9.')
      setMessageType('danger')
      return false
    }

    if (formData.address.trim().length < 10) {
      setMessage('Address must contain at least 10 characters.')
      setMessageType('danger')
      return false
    }

    if (!formData.bookingDate) {
      setMessage('Please select a booking date.')
      setMessageType('danger')
      return false
    }

    if (formData.bookingDate < minDate) {
      setMessage('Booking date cannot be in the past.')
      setMessageType('danger')
      return false
    }

    if (!formData.bookingTime) {
      setMessage('Please select a booking time.')
      setMessageType('danger')
      return false
    }

    if (!provider) {
      setMessage('Professional information is unavailable.')
      setMessageType('danger')
      return false
    }

    return true
  }

  const submitBooking = async () => {
    setMessage('')

    if (!validateForm()) {
      speak('Some booking details are missing or invalid. Please check the form.')
      return
    }

    setSubmitting(true)

    try {
      const bookingData = {
        ...formData,
        customerName: formData.customerName.trim(),
        mobile: formData.mobile.trim(),
        address: formData.address.trim(),
        requirements: formData.requirements.trim(),
        userId: loggedInUser.id,
        userName: loggedInUser.name,
        userEmail: loggedInUser.email,
        providerId: provider.id,
        providerName: provider.name,
        category: provider.category,
        price: provider.price,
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

      await response.json()
      setSuccess(true)
      speak(
        language === 'te-IN'
          ? 'మీ బుకింగ్ విజయవంతంగా నమోదు చేయబడింది.'
          : language === 'hi-IN'
            ? 'आपकी बुकिंग सफलतापूर्वक दर्ज हो गई है।'
            : 'Your booking has been submitted successfully.'
      )
    } catch (submitError) {
      setMessage(submitError.message || 'Something went wrong.')
      setMessageType('danger')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    submitBooking()
  }

  const startConfirmationListening = () => {
    setMessage('')
    setVoiceMessage('')

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceMessage('Speech recognition is not supported in this browser. Use the Confirm Booking button instead.')
      return
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort()
    }

    const recognition = new SpeechRecognition()
    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false
    recognition.maxAlternatives = 3

    recognition.onstart = () => {
      setConfirmationListening(true)
      const prompt = {
        'en-IN': 'Say confirm booking to submit, or say cancel to go back.',
        'te-IN': 'బుకింగ్ నిర్ధారించడానికి నిర్ధారించండి అని చెప్పండి, లేదా రద్దు చేయడానికి రద్దు అని చెప్పండి.',
        'hi-IN': 'बुकिंग पक्की करने के लिए पुष्टि करें कहें, या रद्द करने के लिए रद्द कहें।'
      }
      speak(prompt[language])
    }

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript.toLowerCase()
      setVoiceMessage(`You said: ${spokenText}`)

      const confirmWords = [
        'confirm', 'confirm booking', 'yes', 'అవును', 'నిర్ధారించండి',
        'బుక్ చేయండి', 'पुष्टि', 'पुष्टि करें', 'हाँ', 'हां', 'बुक करें'
      ]
      const cancelWords = [
        'cancel', 'no', 'రద్దు', 'వద్దు', 'नहीं', 'रद्द', 'रद्द करें'
      ]

      if (confirmWords.some(word => spokenText.includes(word))) {
        setVoiceMessage('Booking confirmed. Submitting your request...')
        submitBooking()
      } else if (cancelWords.some(word => spokenText.includes(word))) {
        setVoiceMessage('Booking was not submitted. You can edit the details.')
        speak(
          language === 'te-IN'
            ? 'బుకింగ్ సమర్పించబడలేదు.'
            : language === 'hi-IN'
              ? 'बुकिंग जमा नहीं की गई।'
              : 'Booking was not submitted.'
        )
      } else {
        setVoiceMessage('I did not understand. Please say Confirm Booking or Cancel.')
      }
    }

    recognition.onerror = (event) => {
      setConfirmationListening(false)
      setVoiceMessage(
        event.error === 'not-allowed'
          ? 'Please allow microphone access.'
          : 'Could not recognize your confirmation. Please try again.'
      )
    }

    recognition.onend = () => {
      setConfirmationListening(false)
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
    } catch {
      setConfirmationListening(false)
      setVoiceMessage('Unable to start the microphone. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading booking details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container text-center py-5">
        <h3>{error}</h3>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    )
  }

  if (success) {
    return (
      <div className="container text-center py-5">
        <i className="bi bi-check-circle-fill text-success display-1"></i>
        <h2 className="fw-bold mt-3">Booking Successful!</h2>
        <p className="text-secondary">
          Your booking request has been submitted successfully.
        </p>
        <button className="btn btn-primary mt-3" onClick={() => navigate('/')}>
          Back to Home
        </button>
        <button
          className="btn btn-outline-primary mt-3 ms-2"
          onClick={() => navigate('/bookings')}
        >
          My Bookings
        </button>
      </div>
    )
  }

  const voiceFields = [
    { name: 'customerName', label: 'Customer Name', type: 'text', placeholder: 'Enter your full name' },
    { name: 'mobile', label: 'Mobile Number', type: 'tel', placeholder: 'Enter 10-digit mobile number' },
    { name: 'address', label: 'Service Address', type: 'textarea', placeholder: 'Enter your complete address' },
    { name: 'bookingDate', label: 'Booking Date', type: 'date' },
    { name: 'bookingTime', label: 'Booking Time', type: 'time' },
    { name: 'requirements', label: 'Additional Requirements', type: 'textarea', placeholder: 'Describe your service requirements...' }
  ]

  return (
    <section className="container py-5">
      <div className="text-center mb-5">
        <span className="text-primary fw-bold">BOOK YOUR SERVICE</span>
        <h2 className="fw-bold mt-2">Complete Your Booking</h2>
        <p className="text-secondary">
          Fill in your details by typing or speaking in your preferred language.
        </p>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm mb-4 rounded-4">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Selected Professional</h5>
              <div className="d-flex align-items-center gap-3">
                <div className="provider-avatar">
                  <i className="bi bi-person-fill"></i>
                </div>
                <div>
                  <h5 className="fw-bold mb-1">{provider.name}</h5>
                  <p className="text-primary mb-1">{provider.category}</p>
                  <span className="text-secondary">
                    {provider.experience} Years Experience
                  </span>
                </div>
              </div>
              <hr />
              <h5 className="fw-bold">Service Price: ₹{provider.price}</h5>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-mic-fill fs-4 text-primary"></i>
                <h4 className="fw-bold mb-0">Voice Booking Assistant</h4>
              </div>
              <p className="text-secondary">
                Choose a language, then tap the microphone beside each field. You can review and correct every detail before confirming.
              </p>

              <label className="form-label fw-semibold">Choose your language</label>
              <div className="row g-2 mb-3">
                {languages.map(item => (
                  <div className="col-4" key={item.code}>
                    <button
                      type="button"
                      className={`btn w-100 py-2 ${
                        language === item.code ? 'btn-primary' : 'btn-outline-primary'
                      }`}
                      onClick={() => {
                        stopListening()
                        setLanguage(item.code)
                        setVoiceMessage('')
                      }}
                      disabled={Boolean(listeningField) || confirmationListening}
                    >
                      {item.name}
                    </button>
                  </div>
                ))}
              </div>

              <div className="alert alert-info mb-0" role="note">
                <i className="bi bi-universal-access me-2"></i>
                Speak one detail at a time. Date and time can also be selected using the calendar and clock controls if speech recognition does not understand them.
              </div>

              {voiceMessage && (
                <div className="alert alert-primary mt-3 mb-0" role="status" aria-live="polite">
                  <i className="bi bi-chat-dots me-2"></i>
                  {voiceMessage}
                </div>
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-4">Booking Information</h4>

              {message && (
                <div className={`alert alert-${messageType}`} role="alert">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {voiceFields.map(field => (
                  <div className="mb-3" key={field.name}>
                    <label className="form-label fw-semibold d-flex align-items-center justify-content-between gap-2">
                      <span>{field.label}</span>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          listeningField === field.name ? 'btn-danger' : 'btn-outline-primary'
                        }`}
                        onClick={() => (
                          listeningField === field.name
                            ? stopListening()
                            : startFieldListening(field.name)
                        )}
                        disabled={submitting || (Boolean(listeningField) && listeningField !== field.name) || confirmationListening}
                        aria-label={`Speak ${field.label}`}
                      >
                        <i className={`bi ${
                          listeningField === field.name ? 'bi-stop-fill' : 'bi-mic-fill'
                        } me-1`}></i>
                        {listeningField === field.name ? 'Stop' : 'Speak'}
                      </button>
                    </label>

                    {field.type === 'textarea' ? (
                      <textarea
                        name={field.name}
                        className="form-control"
                        rows="3"
                        placeholder={field.placeholder}
                        value={formData[field.name]}
                        onChange={handleChange}
                        required={field.name !== 'requirements'}
                        minLength={field.name === 'address' ? 10 : undefined}
                      ></textarea>
                    ) : (
                      <input
                        type={field.type}
                        name={field.name}
                        className="form-control"
                        placeholder={field.placeholder}
                        value={formData[field.name]}
                        onChange={handleChange}
                        required
                        min={field.name === 'bookingDate' ? minDate : undefined}
                        pattern={field.name === 'mobile' ? '[6-9][0-9]{9}' : undefined}
                        maxLength={field.name === 'mobile' ? 10 : undefined}
                        minLength={
                          field.name === 'customerName' ? 3 :
                          field.name === 'mobile' ? 10 : undefined
                        }
                      />
                    )}

                    {field.name === 'mobile' && (
                      <small className="text-muted">
                        Enter a 10-digit number starting with 6, 7, 8 or 9.
                      </small>
                    )}
                    {field.name === 'bookingDate' && (
                      <small className="text-muted">
                        Say a date like 15 December 2026, or use the date picker.
                      </small>
                    )}
                    {field.name === 'bookingTime' && (
                      <small className="text-muted">
                        Say a time like 10 AM or 10:30 AM, or use the time picker.
                      </small>
                    )}
                  </div>
                ))}

                <div className="border rounded-4 p-3 mt-4">
                  <h5 className="fw-bold mb-2">
                    <i className="bi bi-clipboard-check me-2 text-primary"></i>
                    Review Your Booking
                  </h5>
                  <p className="small text-secondary">
                    Read your booking details aloud before submitting. You can still edit the form.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-primary rounded-pill"
                    onClick={readBookingSummary}
                    disabled={submitting}
                  >
                    <i className="bi bi-volume-up-fill me-2"></i>
                    Read Booking Summary
                  </button>

                  <button
                    type="button"
                    className={`btn rounded-pill ms-2 ${
                      confirmationListening ? 'btn-danger' : 'btn-outline-success'
                    }`}
                    onClick={
                      confirmationListening
                        ? stopListening
                        : startConfirmationListening
                    }
                    disabled={submitting || Boolean(listeningField)}
                  >
                    <i className={`bi ${
                      confirmationListening ? 'bi-stop-fill' : 'bi-mic-fill'
                    } me-2`}></i>
                    {confirmationListening ? 'Stop Listening' : 'Confirm by Voice'}
                  </button>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 mt-4"
                  disabled={submitting || Boolean(listeningField) || confirmationListening}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Submitting Booking...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-calendar-check me-2"></i>
                      Confirm Booking
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Booking

