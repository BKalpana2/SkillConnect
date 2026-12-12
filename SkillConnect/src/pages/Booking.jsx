import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function Booking() {
  const { id } = useParams()
  const navigate = useNavigate()

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || 'null'
  )

  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [success, setSuccess] = useState(false)

  const [language, setLanguage] = useState('en-IN')
  const [listening, setListening] = useState(false)
  const [confirmationListening, setConfirmationListening] = useState(false)
  const [voiceMessage, setVoiceMessage] = useState('')

  const recognitionRef = useRef(null)
  const audioRef = useRef(null)

  const [formData, setFormData] = useState({
    customerName: loggedInUser?.name || '',
    mobile: loggedInUser?.phone || '',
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

  const languages = [
    { name: 'English', code: 'en-IN' },
    { name: 'తెలుగు', code: 'te-IN' },
    { name: 'हिन्दी', code: 'hi-IN' }
  ]

  useEffect(() => {
    const fetchProvider = async () => {
      try {
        const response = await fetch(`${API_URL}/providers/${id}`)

        if (!response.ok) {
          throw new Error('Professional not found')
        }

        setProvider(await response.json())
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

      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        audioRef.current = null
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

  // Text-to-speech
  // Telugu uses Sonex Labs through the secure local backend.
  // English and Hindi continue using the browser's speech synthesis.

  const speak = async (text) => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
      audioRef.current = null
    }

    window.speechSynthesis?.cancel()

    if (language === 'te-IN') {
      try {
        setVoiceMessage('Preparing Telugu audio...')

        const response = await fetch('http://localhost:5000/api/telugu-tts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ text })
        })

        if (!response.ok) {
          let errorMessage = 'Telugu speech generation failed.'

          try {
            const errorData = await response.json()
            if (errorData.message) errorMessage = errorData.message
          } catch {
            // Keep the default error message if the response is not JSON.
          }

          throw new Error(errorMessage)
        }

        const audioBlob = await response.blob()
        const audioUrl = URL.createObjectURL(audioBlob)
        const audio = new Audio(audioUrl)

        audioRef.current = audio

        audio.onended = () => {
          URL.revokeObjectURL(audioUrl)
          if (audioRef.current === audio) audioRef.current = null
        }

        audio.onerror = () => {
          URL.revokeObjectURL(audioUrl)
          if (audioRef.current === audio) audioRef.current = null
          setVoiceMessage('Unable to play Telugu audio.')
        }

        await audio.play()
        return
      } catch (error) {
        console.error('Telugu TTS error:', error)
        setVoiceMessage(error.message || 'Unable to speak in Telugu.')
        return
      }
    }

    if (!window.speechSynthesis) {
      setVoiceMessage('Speech synthesis is not supported in this browser.')
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)

    utterance.lang = language
    utterance.rate = 0.85
    utterance.pitch = 1

    const voices = window.speechSynthesis.getVoices()

    const selectedVoice = voices.find(voice =>
      voice.lang.toLowerCase() === language.toLowerCase()
    )

    if (selectedVoice) {
      utterance.voice = selectedVoice
      console.log('Selected voice:', selectedVoice.name, selectedVoice.lang)
    } else {
      console.log('No exact voice found for:', language)
    }

    utterance.onstart = () => {
      console.log('Speaking in:', language)
    }

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error)
      setVoiceMessage('Unable to speak the booking summary.')
    }

    window.speechSynthesis.speak(utterance)
  }

  // Parse spoken date
  const parseSpokenDate = (spokenText) => {
    const text = spokenText.trim().toLowerCase()

    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return text
    }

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

    if (
      text.includes('day after tomorrow') ||
      text.includes('ఎల్లుండి') ||
      text.includes('परसों')
    ) {
      parsedDate = new Date()
      parsedDate.setDate(parsedDate.getDate() + 2)
    } else if (
      text.includes('tomorrow') ||
      text.includes('రేపు') ||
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

  // Parse spoken time
  const parseSpokenTime = (spokenText) => {
    const match = spokenText.toLowerCase().match(
      /\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b/i
    )

    if (!match) return ''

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


// Extract booking details in English, Telugu, Roman Telugu, Hindi and Roman Hindi
const extractDetails = (transcript) => {
  let text = transcript.trim()

  // Convert Telugu month names into English for date parsing
  const monthReplacements = {
    'జనవరి': 'January',
    'ఫిబ్రవరి': 'February',
    'మార్చి': 'March',
    'ఏప్రిల్': 'April',
    'మే': 'May',
    'జూన్': 'June',
    'జూలై': 'July',
    'ఆగస్టు': 'August',
    'సెప్టెంబర్': 'September',
    'అక్టోబర్': 'October',
    'నవంబర్': 'November',
    'డిసెంబర్': 'December'
  }

  Object.entries(monthReplacements).forEach(([telugu, english]) => {
    text = text.replaceAll(telugu, english)
  })

  // Extract address
  const addressMatch = text.match(
    /(?:చిరునామా|address|location|पता)\s*(?:is|హै|है)?\s*(.+?)(?=\s*(?:తేదీ|date|दिनांक|तारीख))/i
  )

  // Extract requirements after time or work label
  const requirementsMatch = text.match(
    /(?:పని|అవసరాలు|requirements?|work|काम)\s*(.+)$/i
  )

  // If the work label is not recognized, take text after time
  const afterTime = text.match(
    /(?:సమయం|time|समय)\s*(?:ఉదయం|సాయంత్రం|सुबह|शाम)?\s*(?:పది\s*గంటలు|పదిగంటలు|10\s*(?:గంటలు|గంటలకి|बजे)?|दस\s*बजे)?\s*(.*)$/i
  )

  // Parse date
  const bookingDate = parseSpokenDate(text)

  // Parse time
  let bookingTime = parseSpokenTime(text)

  // Telugu/Hindi fallback for ten o'clock
  if (!bookingTime && /(?:పది\s*గంటలు|పదిగంటలు)/.test(text)) {
    bookingTime = '10:00'
  }

  if (!bookingTime && /दस\s*बजे/.test(text)) {
    bookingTime = '10:00'
  }

  return {
    address: addressMatch?.[1]?.trim() || '',
    bookingDate: bookingDate || '',
    bookingTime: bookingTime || '',
    requirements:
      requirementsMatch?.[1]?.trim() ||
      afterTime?.[1]?.trim() ||
      ''
  }
}

  // ONE microphone for all booking details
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
      language === 'te-IN'
        ? 'వింటున్నాను. మీ బుకింగ్ వివరాలు చెప్పండి.'
        : language === 'hi-IN'
          ? 'सुन रहा है। कृपया अपनी बुकिंग जानकारी बताएं।'
          : 'Listening. Please speak your booking details.'
    )
  }

  recognition.onresult = (event) => {
    const alternatives = Array.from(event.results[0])
      .map(result => result.transcript)

    console.log('Speech alternatives:', alternatives)

   const transcript = alternatives.reduce((longest, current) =>
  current.length > longest.length ? current : longest
)

    console.log('Selected transcript:', transcript)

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
        ? `Recognized: ${detected.join(', ')}. Please check the form.`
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

  const stopListening = () => {
    recognitionRef.current?.stop()
    setListening(false)
    setConfirmationListening(false)
  }

  // Booking summary
const getBookingSummary = () => {
  const getTeluguSpeechName = (name) => {
  const names = {
    'ramesh kumar': 'రమేష్ కుమార్',
    'robert': 'రాబర్ట్'
  }

  return names[String(name || '').trim().toLowerCase()] || name
}
  const convertPhoneToTelugu = (phone) => {
  const teluguDigits = {
    '0': 'సున్నా',
    '1': 'ఒకటి',
    '2': 'రెండు',
    '3': 'మూడు',
    '4': 'నాలుగు',
    '5': 'ఐదు',
    '6': 'ఆరు',
    '7': 'ఏడు',
    '8': 'ఎనిమిది',
    '9': 'తొమ్మిది'
  }

  return String(phone || '')
    .split('')
    .map(digit => teluguDigits[digit] || digit)
    .join(' ')
}
  const noRequirements = {
    'en-IN': 'No additional requirements',
    'te-IN': 'అదనపు అవసరాలు లేవు',
    'hi-IN': 'कोई अतिरिक्त आवश्यकता नहीं है'
  }

  const missing = {
    'en-IN': 'Not provided',
    'te-IN': 'నమోదు చేయలేదు',
    'hi-IN': 'उपलब्ध नहीं है'
  }

  const address = formData.address || missing[language]
  const date = formData.bookingDate || missing[language]
  const time = formData.bookingTime || missing[language]
  const requirements = formData.requirements || noRequirements[language]

  const summaries = {
    'en-IN': `Please confirm your booking.
Professional: ${provider?.name}.
Service: ${provider?.category}.
Customer: ${loggedInUser?.name}.
Mobile: ${loggedInUser?.phone}.
Address: ${address}.
Date: ${date}.
Time: ${time}.
Requirements: ${requirements}.`,

'te-IN': `నమస్కారం. మీ బుకింగ్ వివరాలు చెబుతాను.

సేవ చేసే వ్యక్తి రమేష్ కుమార్.

మీరు చేయించుకునే పని ఎలక్ట్రీషియన్ పని.

మీ పేరు రాబర్ట్.

మీ ఫోన్ నంబర్ ${convertPhoneToTelugu(loggedInUser?.phone)}.

మీ చిరునామా ${formData.address || 'ఇంకా ఇవ్వలేదు'}.

మీరు బుకింగ్ చేసుకునే తేదీ ${formData.bookingDate || 'ఇంకా ఎంచుకోలేదు'}.

మీరు బుకింగ్ చేసుకునే సమయం ${formData.bookingTime || 'ఇంకా ఎంచుకోలేదు'}.

${formData.requirements || 'అదనపు వివరాలు ఏమీ లేవు'}.

దయచేసి వివరాలు సరిచూసుకోండి. బుకింగ్ ఖరారు చేయడానికి నిర్ధారించండి.

${requirements}.`,

    'hi-IN': `कृपया अपनी बुकिंग की पुष्टि करें।
प्रोफेशनल: ${provider?.name}.
सेवा: ${provider?.category}.
ग्राहक: ${loggedInUser?.name}.
मोबाइल नंबर: ${loggedInUser?.phone}.
पता: ${address}.
तारीख: ${date}.
समय: ${time}.
आवश्यकताएं: ${requirements}.`
  }

  return summaries[language] || summaries['en-IN']
}


const readBookingSummary = () => {
  if (!provider) return

  const summary = getBookingSummary()

  console.log('Complete booking summary:', summary)

  speak(summary)

  setVoiceMessage(
    language === 'te-IN'
      ? 'మీ బుకింగ్ వివరాలను వినండి. నిర్ధారించే ముందు వివరాలను మార్చుకోవచ్చు.'
      : language === 'hi-IN'
        ? 'अपनी बुकिंग की जानकारी सुनें। पुष्टि करने से पहले आप विवरण बदल सकते हैं।'
        : 'Listen to the booking summary. You can edit the details before confirming.'
  )
}

  // Validate booking
  const validateForm = () => {
    if (
      localStorage.getItem('isLoggedIn') !== 'true' ||
      !loggedInUser?.id
    ) {
      setMessage('Please login before booking.')
      setMessageType('danger')
      return false
    }

    if (loggedInUser.role && loggedInUser.role !== 'customer') {
      setMessage('Only customers can book services.')
      setMessageType('danger')
      return false
    }

    if (!loggedInUser.name || loggedInUser.name.trim().length < 3) {
      setMessage('Registered customer name is unavailable.')
      setMessageType('danger')
      return false
    }

    if (!/^[6-9][0-9]{9}$/.test(String(loggedInUser.phone || ''))) {
      setMessage('Registered mobile number is invalid.')
      setMessageType('danger')
      return false
    }

    if (formData.address.trim().length < 10) {
      setMessage('Please enter your complete service address.')
      setMessageType('danger')
      return false
    }

    if (!formData.bookingDate || formData.bookingDate < minDate) {
      setMessage('Please select a valid booking date.')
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

  // Submit booking
  const submitBooking = async () => {
    setMessage('')

    if (!validateForm()) {
      return
    }

    setSubmitting(true)

    try {
      const bookingData = {
        ...formData,
        customerName: loggedInUser.name.trim(),
        mobile: String(loggedInUser.phone).trim(),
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

      await response.json()
      setSuccess(true)

      speak(
        language === 'te-IN'
          ? 'మీ బుకింగ్ విజయవంతంగా నమోదు చేయబడింది.'
          : language === 'hi-IN'
            ? 'आपकी बुकिंग सफलतापूर्वक दर्ज हो गई है।'
            : 'Your booking has been submitted successfully.'
      )
    } catch (err) {
      setMessage(err.message)
      setMessageType('danger')
    } finally {
      setSubmitting(false)
    }
  }

  // Voice confirmation
  // Voice confirmation with spoken prompt first
const startConfirmationListening = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    setVoiceMessage('Speech recognition is not supported.')
    return
  }

  // Stop any previous speech
  window.speechSynthesis.cancel()

  const prompts = {
    'en-IN':
      'Your booking is ready. Do you want to confirm your booking? Please say Yes to confirm or No to cancel.',
    'te-IN':
      'మీ బుకింగ్ సిద్ధంగా ఉంది. బుకింగ్‌ను నిర్ధారించాలనుకుంటున్నారా? అవును లేదా కాదు అని చెప్పండి.',
    'hi-IN':
      'आपकी बुकिंग तैयार है। क्या आप बुकिंग की पुष्टि करना चाहते हैं? पुष्टि के लिए हाँ या रद्द करने के लिए नहीं कहें।'
  }

  const startRecognition = () => {
    const recognition = new SpeechRecognition()

    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false

    recognitionRef.current = recognition

    recognition.onstart = () => {
      setConfirmationListening(true)
      setVoiceMessage('Listening. Please say Yes to confirm or No to cancel.')
    }

    recognition.onresult = (event) => {
      const answer = event.results[0][0].transcript
        .toLowerCase()
        .trim()

      console.log('Confirmation heard:', answer)

      const confirmWords = [
        'confirm', 'yes', 'yes confirm',
        'అవును', 'నిర్ధారించండి',
        'हाँ', 'हां', 'पुष्टि करें'
      ]

      const cancelWords = [
        'cancel', 'no', 'no cancel',
        'వద్దు', 'కాదు', 'రద్దు',
        'नहीं', 'रद्द करें'
      ]

      if (confirmWords.some(word => answer.includes(word))) {
        setVoiceMessage('Booking confirmed. Submitting...')
        submitBooking()
      } else if (cancelWords.some(word => answer.includes(word))) {
        setVoiceMessage('Booking not submitted. You can edit the details.')

        const cancelSpeech = new SpeechSynthesisUtterance(
          language === 'te-IN'
            ? 'మీ బుకింగ్ నిర్ధారించబడలేదు.'
            : language === 'hi-IN'
              ? 'आपकी बुकिंग की पुष्टि नहीं हुई है।'
              : 'Your booking has not been confirmed.'
        )

        cancelSpeech.lang = language
        window.speechSynthesis.speak(cancelSpeech)
      } else {
        setVoiceMessage('I could not understand. Please try again.')
      }
    }

    recognition.onerror = (event) => {
      setConfirmationListening(false)
      setVoiceMessage(
        `Voice recognition error: ${event.error}. Please try again.`
      )
    }

    recognition.onend = () => {
      setConfirmationListening(false)
    }

    try {
      recognition.start()
    } catch (error) {
      setConfirmationListening(false)
      setVoiceMessage('Unable to start microphone. Please try again.')
      console.error(error)
    }
  }

  const prompt = new SpeechSynthesisUtterance(
    prompts[language] || prompts['en-IN']
  )

  prompt.lang = language
  prompt.rate = 0.9

  prompt.onend = () => {
    startRecognition()
  }

  prompt.onerror = (event) => {
    console.error('Confirmation prompt error:', event.error)
    setVoiceMessage('Could not play the prompt. Starting microphone...')
    startRecognition()
  }

  setVoiceMessage('Please listen to the confirmation instructions.')

  window.speechSynthesis.speak(prompt)
}

  // Loading
  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" />
        <p className="mt-3">Loading booking details...</p>
      </div>
    )
  }

  // Error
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

  // Success
  if (success) {
    return (
      <div className="container text-center py-5">
        <i className="bi bi-check-circle-fill text-success display-1" />
        <h2 className="fw-bold mt-3">Booking Successful!</h2>
        <p>Your booking request has been submitted successfully.</p>

        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate('/')}
        >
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

  return (
    <section className="container py-5">

      <div className="text-center mb-5">
        <span className="text-primary fw-bold">BOOK YOUR SERVICE</span>
        <h2 className="fw-bold mt-2">Complete Your Booking</h2>
        <p className="text-secondary">
          Your registered details are filled automatically.
          Speak or type the remaining booking information.
        </p>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">

          {/* Professional Details */}
          <div className="card border-0 shadow-sm mb-4 rounded-4">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Selected Professional</h5>

              <h5 className="fw-bold">{provider.name}</h5>
              <p className="text-primary mb-1">{provider.category}</p>
              <p className="text-secondary">
                {provider.experience} Years Experience
              </p>

              <h5 className="fw-bold">Service Price: ₹{provider.price}</h5>
            </div>
          </div>

          {/* Voice Assistant */}
          <div className="card border-0 shadow rounded-4 mb-4">
            <div className="card-body p-4 text-center">

              <i className="bi bi-mic-fill display-4 text-primary" />

              <h4 className="fw-bold mt-2">Voice Booking Assistant</h4>

              <p className="text-secondary">
                Choose your language and use one microphone
                to speak all your booking details.
              </p>

              <label className="form-label fw-semibold">
                Choose your language
              </label>

              <div className="d-flex justify-content-center gap-2 flex-wrap mb-4">
                {languages.map(item => (
                  <button
                    type="button"
                    key={item.code}
                    className={`btn ${
                      language === item.code
                        ? 'btn-primary'
                        : 'btn-outline-primary'
                    }`}
                    onClick={() => setLanguage(item.code)}
                    disabled={listening || confirmationListening}
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              <div className="alert alert-info text-start">
                <strong>Example:</strong>
                <p className="mb-0 mt-2">
                  Address Kukatpally Hyderabad, date 15 December 2026,
                  time 10 AM, requirements fan repair.
                </p>
                <hr />
                <strong>తెలుగు / हिन्दी:</strong>
                <p className="mb-0 mt-2">
                  You can speak using your selected language.
                  Please use the address, date, time and work labels
                  where possible.
                </p>
              </div>

              <button
                type="button"
                className={`btn ${
                  listening ? 'btn-danger' : 'btn-primary'
                } btn-lg rounded-pill px-5 py-3`}
                onClick={startVoiceBooking}
                disabled={submitting || confirmationListening}
              >
                <i className={`bi ${
                  listening ? 'bi-stop-circle-fill' : 'bi-mic-fill'
                } me-2`} />

                {listening ? 'Stop Listening' : 'Start Voice Booking'}
              </button>

              <div
                className="mt-3"
                role="status"
                aria-live="polite"
              >
                {voiceMessage || 'Tap the microphone and speak your details.'}
              </div>

            </div>
          </div>

          {/* Booking Form */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">

              <h4 className="fw-bold mb-4">Booking Information</h4>

              {message && (
                <div className={`alert alert-${messageType}`}>
                  {message}
                </div>
              )}

              <form onSubmit={(e) => {
                e.preventDefault()
                submitBooking()
              }}>

                {/* Customer Name */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Customer Name
                  </label>

                  <input
                    type="text"
                    className="form-control bg-light"
                    value={loggedInUser?.name || ''}
                    readOnly
                  />
                  <small className="text-muted">
                    Automatically filled from your account.
                  </small>
                </div>

                {/* Mobile */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Mobile Number
                  </label>

                  <input
                    type="tel"
                    className="form-control bg-light"
                    value={loggedInUser?.phone || ''}
                    readOnly
                  />
                  <small className="text-muted">
                    Automatically filled from your account.
                  </small>
                </div>

                {/* Address */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Service Address *
                  </label>

                  <textarea
                    name="address"
                    className="form-control"
                    rows="3"
                    placeholder="Enter your complete address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    minLength="10"
                  />
                </div>

                {/* Date */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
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

                {/* Time */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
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

                {/* Requirements */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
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

                {/* Review */}
                <div className="border rounded-4 p-3 mt-4">
                  <h5 className="fw-bold mb-3">
                    <i className="bi bi-clipboard-check text-primary me-2" />
                    Review Your Booking
                  </h5>

                  <button
                    type="button"
                    className="btn btn-outline-primary rounded-pill"
                    onClick={readBookingSummary}
                  >
                    <i className="bi bi-volume-up-fill me-2" />
                    Read Booking Summary
                  </button>

                  <button
                    type="button"
                    className={`btn rounded-pill ms-2 ${
                      confirmationListening
                        ? 'btn-danger'
                        : 'btn-outline-success'
                    }`}
                    onClick={() => {
                      if (confirmationListening) {
                        stopListening()
                      } else {
                        startConfirmationListening()
                      }
                    }}
                    disabled={submitting || listening}
                  >
                    <i className="bi bi-mic-fill me-2" />
                    {confirmationListening
                      ? 'Listening...'
                      : 'Confirm by Voice'}
                  </button>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 mt-4"
                  disabled={
                    submitting || listening || confirmationListening
                  }
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Submitting Booking...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-calendar-check me-2" />
                      Confirm Booking
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary w-100 mt-2"
                  onClick={() => navigate(-1)}
                >
                  Cancel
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
