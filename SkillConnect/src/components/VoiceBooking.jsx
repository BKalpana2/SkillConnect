import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API_URL from '../services/api'

function VoiceBooking() {

  const [language, setLanguage] = useState('en-IN')
  const [transcript, setTranscript] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState('')
  const [providers, setProviders] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const [speakingProvider, setSpeakingProvider] = useState(null)
  const [selectionListening, setSelectionListening] = useState(false)
  const [selectionMessage, setSelectionMessage] = useState('')

  const recognitionRef = useRef(null)
  const selectionRecognitionRef = useRef(null)
  const navigate = useNavigate()

  const languages = [
    { name: 'English', code: 'en-IN' },
    { name: 'తెలుగు', code: 'te-IN' },
    { name: 'हिन्दी', code: 'hi-IN' }
  ]

  // Normalize text before comparing
  const normalizeText = (text) => {
    return String(text || '')
      .toLowerCase()
      .normalize('NFC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  // Start voice recognition
  const startListening = () => {

    setError('')
    setTranscript('')
    setProviders([])
    setSearchMessage('')
    setSelectionMessage('')

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Speech recognition is not supported. Please try Google Chrome.')
      return
    }

    const recognition = new SpeechRecognition()

    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false
    recognition.maxAlternatives = 3

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event) => {

      const results = event.results[0]

      // Check all available speech recognition alternatives
      let recognizedText = ''

      for (let i = 0; i < results.length; i++) {

        const alternative = results[i].transcript

        if (alternative) {
          recognizedText = alternative
          break
        }

      }

      setTranscript(recognizedText)
      setError('')

    }

    recognition.onerror = (event) => {

      setIsListening(false)

      if (event.error === 'not-allowed') {
        setError('Please allow microphone access in your browser.')
      } else if (event.error === 'no-speech') {
        setError('No speech detected. Please try again.')
      } else if (event.error === 'network') {
        setError('Network error. Please check your internet connection.')
      } else {
        setError('Voice recognition failed. Please try again.')
      }

    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
    } catch {
      setIsListening(false)
      setError('Unable to start the microphone. Please try again.')
    }

  }

  // Stop voice recognition
  const stopListening = () => {

    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }

    setIsListening(false)

  }

  // Telugu and Hindi service keywords
  const serviceKeywords = {

    electrician: [
      'electrician',
      'electrical',
      'electric',
      'ఎలక్ట్రీషియన్',
      'ఎలక్ట్రిషియన్',
      'ఎలక్ట్రిషన్',
      'ఎలక్ట్రీషన్',
      'కరెంట్',
      'కరెంటు',
      'బిజిలీ',
      'बिजली मिस्त्री',
      'इलेक्ट्रीशियन',
      'इलेक्ट्रिशियन',
      'इलेक्ट्रिशन'
    ],

    plumber: [
      'plumber',
      'plumbing',
      'ప్లంబర్',
      'ప్లంబింగ్',
      'నీటి పైపు',
      'నీటి సమస్య',
      'प्लम्बर',
      'प्लंबर',
      'नल',
      'पानी का पाइप'
    ],

    carpenter: [
      'carpenter',
      'carpentry',
      'కార్పెంటర్',
      'వడ్రంగి',
      'बढ़ई',
      'कारपेंटर'
    ],

    cleaning: [
      'cleaning',
      'cleaner',
      'క్లీనింగ్',
      'శుభ్రం',
      'ఇల్లు శుభ్రం',
      'सफाई',
      'क्लीनिंग'
    ],

    painting: [
      'painting',
      'painter',
      'పెయింటింగ్',
      'రంగులు',
      'పెయింటర్',
      'पेंटिंग',
      'पेंटर'
    ],

    'ac repair': [
      'ac repair',
      'air conditioner',
      'ac service',
      'ఏసీ',
      'ఏసి',
      'ఏసీ రిపేర్',
      'ఏసి రిపేర్',
      'एसी रिपेयर',
      'एसी सर्विस'
    ]

  }

  // Find service from spoken words
  const detectService = (spokenText) => {

    const normalizedSpeech = normalizeText(spokenText)

    return Object.keys(serviceKeywords).find(category => {

      return serviceKeywords[category].some(keyword =>
        normalizedSpeech.includes(normalizeText(keyword))
      )

    })

  }

  // Location name variations
  const locationAliases = {

    kukatpally: [
      'kukatpally',
      'kukat pali',
      'కూకట్పల్లి',
      'కూకట్‌పల్లి',
      'కూకట్ పల్లి',
      'కూకట్‌పల్లి',
      'కూకట పల్లి',
      'కుకట్ పల్లి'
    ],

    miyapur: [
      'miyapur',
      'మియాపూర్',
      'మియాపుర్'
    ],

    madhapur: [
      'madhapur',
      'మాదాపూర్',
      'మధాపూర్'
    ],

    hyderabad: [
      'hyderabad',
      'హైదరాబాద్',
      'హైదరాబాదు'
    ],

    manikonda: [
      'manikonda',
      'మణికొండ',
      'మానికొండ'
    ]

  }

  // Find location from spoken words and provider locations
  const detectLocation = (spokenText, allProviders) => {

    const normalizedSpeech = normalizeText(spokenText)

    for (const provider of allProviders) {

      const providerLocation = normalizeText(provider.location)

      if (!providerLocation) {
        continue
      }

      // Check English location name
      if (normalizedSpeech.includes(providerLocation)) {
        return provider.location
      }

      // Check Telugu and Hindi location variations
      const aliases = locationAliases[providerLocation] || []

      const matchedAlias = aliases.some(alias =>
        normalizedSpeech.includes(normalizeText(alias))
      )

      if (matchedAlias) {
        return provider.location
      }

    }

    return null

  }

  // Search professionals using recognized speech
  const findProfessionals = async () => {

    if (!transcript.trim()) {
      setSearchMessage('Please speak your service requirement first.')
      return
    }

    setSearching(true)
    setError('')
    setSearchMessage('')
    setSelectionMessage('')
    setProviders([])

    try {

      const response = await fetch(`${API_URL}/providers`)

      if (!response.ok) {
        throw new Error('Unable to load professionals.')
      }

      const allProviders = await response.json()

      const spokenText = normalizeText(transcript)

      // Detect service
      const detectedService = detectService(spokenText)

      if (!detectedService) {

        setSearchMessage(
          'Service not recognized. Please say Electrician, Plumber, Carpenter, Cleaning, Painting or AC Repair.'
        )

        return

      }

      // Detect location
      const detectedLocation = detectLocation(
        spokenText,
        allProviders
      )

      // Filter matching professionals
      const matchingProviders = allProviders.filter(provider => {

        const category = normalizeText(provider.category)
        const location = normalizeText(provider.location)

        const serviceMatches =
          detectedService === 'ac repair'
            ? category.includes('ac') || category.includes('air conditioner')
            : category.includes(detectedService)

        const locationMatches = detectedLocation
          ? location === normalizeText(detectedLocation)
          : true

        return serviceMatches && locationMatches

      })

      setProviders(matchingProviders)

      if (matchingProviders.length === 0) {

        setSearchMessage(
          `No ${detectedService} professionals found${detectedLocation ? ` in ${detectedLocation}` : ''}.`
        )

      } else {

        setSearchMessage(
          `${matchingProviders.length} professional(s) found for ${detectedService}${detectedLocation ? ` in ${detectedLocation}` : ''}.`
        )

      }

    } catch (error) {

      setError(error.message)

    } finally {

      setSearching(false)

    }

  }


  // Start a separate microphone session to select a professional by name
  const startSelectionListening = () => {

    setError('')
    setSelectionMessage('')

    if (providers.length === 0) {
      setSelectionMessage('Please find professionals first.')
      return
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Speech recognition is not supported. Please try Google Chrome.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = false
    recognition.maxAlternatives = 3

    setSelectionListening(true)
    setSelectionMessage('Listening for a professional name...')

    recognition.onresult = (event) => {
      const alternatives = event.results[0]
      const spokenName = normalizeText(
        Array.from(alternatives).map(item => item.transcript).join(' ')
      )

      setSelectionMessage(`You said: ${spokenName}`)

      // Common spoken forms for names stored in English in JSON Server.
      const nameAliases = {
        'ramesh kumar': [
          'ramesh kumar', 'ramesh', 'రమేష్ కుమార్', 'రమేష్',
          'రమేశ్ కుమార్', 'రమేశ్', 'रमेश कुमार', 'रमेश'
        ],
        'suresh kumar': [
          'suresh kumar', 'suresh', 'సురేష్ కుమార్', 'సురేష్',
          'सुरेश कुमार', 'सुरेश'
        ],
        'rajesh sharma': [
          'rajesh sharma', 'rajesh', 'రాజేష్ శర్మ', 'రాజేష్',
          'राजेश शर्मा', 'राजेश'
        ],
        'priya sharma': [
          'priya sharma', 'priya', 'ప్రియా శర్మ', 'ప్రియా',
          'प्रिया शर्मा', 'प्रिया'
        ]
      }

      const selectedProvider = providers.find(provider => {
        const providerName = normalizeText(provider.name)
        const aliases = nameAliases[providerName] || [providerName]

        return aliases.some(alias =>
          spokenName.includes(normalizeText(alias))
        )
      })

      if (selectedProvider) {
        setSelectionMessage(`Selected ${selectedProvider.name}. Opening details...`)
        window.setTimeout(() => {
          navigate(`/provider/${selectedProvider.id}`)
        }, 700)
      } else {
        setSelectionMessage(
          'I could not identify that professional. Please say the name shown on the card, for example: Select Ramesh Kumar.'
        )
      }
    }

    recognition.onerror = (event) => {
      setSelectionListening(false)

      if (event.error === 'not-allowed') {
        setError('Please allow microphone access in your browser.')
      } else if (event.error === 'no-speech') {
        setSelectionMessage('No name detected. Please try again.')
      } else if (event.error === 'network') {
        setError('Network error. Please check your internet connection.')
      } else {
        setError('Voice selection failed. Please try again.')
      }
    }

    recognition.onend = () => {
      setSelectionListening(false)
    }

    selectionRecognitionRef.current = recognition

    try {
      recognition.start()
    } catch {
      setSelectionListening(false)
      setError('Unable to start the microphone. Please try again.')
    }
  }

  const stopSelectionListening = () => {
    if (selectionRecognitionRef.current) {
      selectionRecognitionRef.current.stop()
    }
    setSelectionListening(false)
  }

  // Read professional details aloud
  const speakProvider = (provider) => {

    if (!('speechSynthesis' in window)) {
      setError('Text-to-speech is not supported in this browser.')
      return
    }

    window.speechSynthesis.cancel()

    const messages = {

      'en-IN': `Professional name: ${provider.name}.
      Service: ${provider.category}.
      Location: ${provider.location}.
      Experience: ${provider.experience} years.
      Rating: ${provider.rating || 'Not available'}.
      Price: ${provider.price ? provider.price + ' rupees' : 'Not available'}.`,

      'te-IN': `ప్రొఫెషనల్ పేరు: ${provider.name}.
      సేవ: ${provider.category}.
      ప్రాంతం: ${provider.location}.
      అనుభవం: ${provider.experience} సంవత్సరాలు.
      రేటింగ్: ${provider.rating || 'అందుబాటులో లేదు'}.
      ధర: ${provider.price ? provider.price + ' రూపాయలు' : 'అందుబాటులో లేదు'}.`,

      'hi-IN': `प्रोफेशनल का नाम: ${provider.name}.
      सेवा: ${provider.category}.
      स्थान: ${provider.location}.
      अनुभव: ${provider.experience} साल.
      रेटिंग: ${provider.rating || 'उपलब्ध नहीं'}.
      कीमत: ${provider.price ? provider.price + ' रुपये' : 'उपलब्ध नहीं'}.`

    }

    const utterance = new SpeechSynthesisUtterance(
      messages[language]
    )

    utterance.lang = language
    utterance.rate = 0.9
    utterance.pitch = 1

    utterance.onstart = () => {
      setSpeakingProvider(provider.id)
    }

    utterance.onend = () => {
      setSpeakingProvider(null)
    }

    utterance.onerror = () => {
      setSpeakingProvider(null)
      setError('Unable to read professional details. Please try again.')
    }

    window.speechSynthesis.speak(utterance)

  }

  // Stop reading details
  const stopSpeaking = () => {

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }

    setSpeakingProvider(null)

  }

  // Clear transcript and results
  const clearTranscript = () => {

    setTranscript('')
    setProviders([])
    setSearchMessage('')
    setSelectionMessage('')
    setError('')

  }

  // Clean up microphone and speech
  useEffect(() => {

    return () => {

      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }

      if (selectionRecognitionRef.current) {
        selectionRecognitionRef.current.abort()
      }

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }

    }

  }, [])

  return (

    <div className="card border-0 shadow-sm rounded-4">

      <div className="card-body p-4 p-md-5">

        <div className="text-center mb-4">

          <div
            className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: '75px', height: '75px' }}
          >
            <i className="bi bi-mic-fill fs-1 text-primary"></i>
          </div>

          <h3 className="fw-bold">Voice Booking</h3>

          <p className="text-secondary">
            Speak in your preferred language to find professionals.
          </p>

        </div>

        {/* Language Selection */}

        <div className="mb-4">

          <label className="form-label fw-semibold">
            <i className="bi bi-translate me-2 text-primary"></i>
            Select Your Language
          </label>

          <div className="row g-3">

            {languages.map(item => (

              <div className="col-4" key={item.code}>

                <button
                  type="button"
                  className={`btn w-100 rounded-3 py-3 ${
                    language === item.code
                      ? 'btn-primary'
                      : 'btn-outline-primary'
                  }`}
                  onClick={() => {
                    stopSpeaking()
                    setLanguage(item.code)
                    clearTranscript()
                  }}
                  disabled={isListening}
                >
                  {item.name}
                </button>

              </div>

            ))}

          </div>

        </div>

        {/* Microphone */}

        <div className="text-center mb-4">

          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`btn rounded-circle shadow ${
              isListening ? 'btn-danger' : 'btn-primary'
            }`}
            style={{ width: '90px', height: '90px' }}
            aria-label={isListening ? 'Stop listening' : 'Start voice recognition'}
          >

            <i
              className={`bi ${
                isListening ? 'bi-stop-fill' : 'bi-mic-fill'
              }`}
              style={{ fontSize: '36px' }}
            ></i>

          </button>

          <p
            className={`fw-semibold mt-3 mb-1 ${
              isListening ? 'text-danger' : 'text-dark'
            }`}
            aria-live="polite"
          >
            {isListening
              ? 'Listening... Speak now'
              : 'Tap the microphone and speak'}
          </p>

          <small className="text-secondary">
            {isListening
              ? 'Tap the button again to stop.'
              : 'Allow microphone permission when requested.'}
          </small>

        </div>

        {/* Recognized Speech */}

        <div className="bg-light rounded-4 p-4">

          <h6 className="fw-bold mb-3">
            <i className="bi bi-chat-left-text me-2 text-primary"></i>
            Your Spoken Words
          </h6>

          {transcript ? (

            <>
              <p className="text-dark mb-3 fs-5" aria-live="polite">
                {transcript}
              </p>

              <div className="d-flex flex-wrap gap-2">

                <button
                  type="button"
                  className="btn btn-primary rounded-pill px-4"
                  onClick={findProfessionals}
                  disabled={searching}
                >
                  {searching ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Searching...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-search me-2"></i>
                      Find Professionals
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill"
                  onClick={clearTranscript}
                >
                  <i className="bi bi-trash me-2"></i>
                  Clear
                </button>

              </div>

            </>

          ) : (

            <p className="text-secondary mb-0">
              Your recognized speech will appear here.
            </p>

          )}

        </div>

        {/* Search Message */}

        {searchMessage && (

          <div className="alert alert-info rounded-3 mt-3 mb-0" role="status">
            <i className="bi bi-info-circle me-2"></i>
            {searchMessage}
          </div>

        )}

        {/* Error */}

        {error && (

          <div className="alert alert-warning rounded-3 mt-3 mb-0" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
          </div>

        )}

        {/* Matching Professionals */}

        {providers.length > 0 && (

          <div className="mt-5">

            <h4 className="fw-bold mb-4">
              <i className="bi bi-people-fill text-primary me-2"></i>
              Matching Professionals
            </h4>

            <div className="alert alert-primary rounded-4 mb-4">
              <div className="fw-semibold mb-2">
                <i className="bi bi-mic me-2"></i>
                Select a professional using your voice
              </div>
              <p className="small mb-3">
                Say the professional's name in English, Telugu or Hindi.
                For example: Ramesh Kumar / రమేష్ కుమార్ / रमेश कुमार।
              </p>
              <button
                type="button"
                className={`btn rounded-pill px-4 ${
                  selectionListening ? 'btn-danger' : 'btn-primary'
                }`}
                onClick={
                  selectionListening
                    ? stopSelectionListening
                    : startSelectionListening
                }
                disabled={isListening}
              >
                <i className={`bi ${
                  selectionListening ? 'bi-stop-fill' : 'bi-mic-fill'
                } me-2`}></i>
                {selectionListening
                  ? 'Stop Listening'
                  : 'Select Professional by Voice'}
              </button>

              {selectionMessage && (
                <p className="small mt-3 mb-0" aria-live="polite">
                  {selectionMessage}
                </p>
              )}
            </div>

            <div className="row g-3">

              {providers.map(provider => (

                <div className="col-md-6" key={provider.id}>

                  <div className="card border shadow-sm rounded-4 h-100">

                    <div className="card-body p-4">

                      <div className="d-flex align-items-center gap-3 mb-3">

                        <div className="bg-primary bg-opacity-10 rounded-circle p-3">
                          <i className="bi bi-person-fill fs-3 text-primary"></i>
                        </div>

                        <div>
                          <h5 className="fw-bold mb-1">
                            {provider.name}
                          </h5>

                          <span className="badge bg-primary-subtle text-primary">
                            {provider.category}
                          </span>
                        </div>

                      </div>

                      <p className="text-secondary mb-2">
                        <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                        {provider.location}
                      </p>

                      <p className="text-secondary mb-2">
                        <i className="bi bi-briefcase-fill text-primary me-2"></i>
                        {provider.experience} years experience
                      </p>

                      <p className="text-secondary mb-3">
                        <i className="bi bi-star-fill text-warning me-2"></i>
                        {provider.rating || 'New'} Rating
                      </p>

                      <h5 className="fw-bold text-success mb-3">
                        {provider.price
                          ? `₹${provider.price}`
                          : 'Price not available'}
                      </h5>

                      <button
                        type="button"
                        className="btn btn-outline-primary w-100 rounded-pill mb-2"
                        onClick={() => {
                          if (speakingProvider === provider.id) {
                            stopSpeaking()
                          } else {
                            speakProvider(provider)
                          }
                        }}
                      >
                        <i className={`bi ${
                          speakingProvider === provider.id
                            ? 'bi-stop-circle-fill'
                            : 'bi-volume-up-fill'
                        } me-2`}></i>

                        {speakingProvider === provider.id
                          ? 'Stop Reading'
                          : 'Listen to Details'}
                      </button>

                      <Link
                        to={`/provider/${provider.id}`}
                        className="btn btn-primary w-100 rounded-pill"
                      >
                        View Professional
                        <i className="bi bi-arrow-right ms-2"></i>
                      </Link>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          </div>

        )}

      </div>

    </div>

  )

}

export default VoiceBooking
