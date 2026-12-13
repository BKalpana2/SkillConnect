import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import ProviderCard from '../components/ProviderCard'
import API_URL from '../services/api'

function SearchResults() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const service = searchParams.get('service') || ''
  const location = searchParams.get('location') || ''
  const name = searchParams.get('name') || ''
  const viewOnlyCards = searchParams.get('view') === 'cards'
  const voiceMode = searchParams.get('voice') === 'true'

  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchName, setSearchName] = useState(name)
  const [searchLocation, setSearchLocation] = useState(location)
  const [searchService, setSearchService] = useState(service)
  const [sortBy, setSortBy] = useState('default')

  const [voiceLanguage, setVoiceLanguage] = useState('en-IN')
  const [isListening, setIsListening] = useState(false)
  const [isSelectingLanguage, setIsSelectingLanguage] = useState(false)
  const [voiceMessage, setVoiceMessage] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)

  const recognitionRef = useRef(null)
  const speechRequestIdRef = useRef(0)

  const announceResultsRef = useRef(false)
  const voiceResultsRef = useRef([])
  const voiceIndexRef = useRef(0)
  const lastSpokenTextRef = useRef('')
  const speechCancelledRef = useRef(false)
  const commandModeRef = useRef(false)
  const commandRestartTimerRef = useRef(null)
  const speechActiveRef = useRef(false)

  const languageSelectionActiveRef = useRef(false)
  const languageSelectedRef = useRef(false)
  const languageAttemptIndexRef = useRef(0)
  const languageAttemptsRef = useRef(['en-IN', 'hi-IN'])

  const categories = [
    'Electrical',
    'Plumbing',
    'Carpentry',
    'Home Cleaning',
    'AC Repair',
    'Painting',
    'Appliance Repair',
    'Gardening'
  ]

  // Match service-card names with the category names stored in db.json.
  const categoryAliases = {
    electrical: ['electrical', 'electrician', 'electric'],
    plumbing: ['plumbing', 'plumber'],
    carpentry: ['carpentry', 'carpenter'],
    'home cleaning': ['home cleaning', 'cleaning', 'cleaner'],
    'ac repair': ['ac repair', 'ac', 'air conditioner', 'air conditioning'],
    painting: ['painting', 'painter'],
    'appliance repair': [
      'appliance repair',
      'appliance',
      'washing machine',
      'refrigerator'
    ],
    gardening: ['gardening', 'gardener', 'garden']
  }

  const voiceServices = [
    {
      category: 'Electrical',
      keywords: ['electrician', 'electrical', 'electric']
    },
    {
      category: 'Plumbing',
      keywords: ['plumber', 'plumbing']
    },
    {
      category: 'Carpentry',
      keywords: ['carpenter', 'carpentry', 'badhai']
    },
    {
      category: 'Home Cleaning',
      keywords: ['cleaning', 'cleaner', 'home cleaning', 'safai']
    },
    {
      category: 'AC Repair',
      keywords: ['ac repair', 'air conditioner', 'ac service']
    },
    {
      category: 'Painting',
      keywords: ['painting', 'painter']
    },
    {
      category: 'Appliance Repair',
      keywords: [
        'appliance repair',
        'washing machine',
        'refrigerator repair'
      ]
    },
    {
      category: 'Gardening',
      keywords: ['gardening', 'gardener', 'garden']
    }
  ]

  const voiceLocations = [
    {
      name: 'Hyderabad',
      keywords: ['hyderabad', 'हैदराबाद']
    },
    {
      name: 'Kukatpally',
      keywords: ['kukatpally', 'कुकटपल्ली']
    },
    {
      name: 'Secunderabad',
      keywords: ['secunderabad', 'सिकंदराबाद']
    },
    {
      name: 'Guntur',
      keywords: ['guntur', 'गुंटूर']
    },
    {
      name: 'Vijayawada',
      keywords: ['vijayawada', 'विजयवाड़ा']
    },
    {
      name: 'Madhapur',
      keywords: ['madhapur', 'माधापुर']
    },
    {
      name: 'Ameerpet',
      keywords: ['ameerpet', 'अमीरपेट']
    }
  ]

  // SYNC SEARCH PARAMETERS
  useEffect(() => {
    setSearchName(name)
    setSearchLocation(location)
    setSearchService(service)
  }, [name, location, service])

  // FETCH PROFESSIONALS
  useEffect(() => {
    const fetchProviders = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/providers`)

        if (!response.ok) {
          throw new Error('Unable to fetch providers')
        }

        const data = await response.json()

        setProviders(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Provider fetch error:', err)
        setError('Unable to load professionals. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProviders()
  }, [])

  // STOP CURRENT SPEECH
  const stopSpeaking = () => {
    speechCancelledRef.current = true
    speechRequestIdRef.current += 1

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }

    setIsSpeaking(false)
  }

  // TEXT TO SPEECH - ENGLISH AND HINDI
  const speakText = (text) => {
    if (!text || !window.speechSynthesis) {
      setIsSpeaking(false)
      return Promise.resolve()
    }

    stopSpeaking()
    speechCancelledRef.current = false

    const requestId = ++speechRequestIdRef.current

    lastSpokenTextRef.current = text
    setIsSpeaking(true)
    speechActiveRef.current = true

    return new Promise(resolve => {
      const utterance = new SpeechSynthesisUtterance(text)

      utterance.lang = voiceLanguage
      utterance.rate = 0.85
      utterance.pitch = 1

      const isCurrentRequest = () =>
        !speechCancelledRef.current &&
        requestId === speechRequestIdRef.current

      utterance.onend = () => {
        if (isCurrentRequest()) {
          setIsSpeaking(false)
          speechActiveRef.current = false
          if (commandModeRef.current) {
            clearTimeout(commandRestartTimerRef.current)
            commandRestartTimerRef.current = setTimeout(startCommandListening, 350)
          }
        }

        resolve()
      }

      utterance.onerror = (event) => {
        console.error('Browser speech error:', event.error)

        if (isCurrentRequest()) {
          setIsSpeaking(false)
          speechActiveRef.current = false
          setVoiceMessage('Unable to speak this message.')
          if (commandModeRef.current) {
            clearTimeout(commandRestartTimerRef.current)
            commandRestartTimerRef.current = setTimeout(startCommandListening, 350)
          }
        }

        resolve()
      }

      window.speechSynthesis.speak(utterance)
    })
  }

  // LISTEN FOR VOICE COMMANDS AFTER READING THE RESULTS
  const startCommandListening = () => {
    if (!commandModeRef.current || speechActiveRef.current) return

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) return

    try {
      const recognition = new SpeechRecognition()
      recognition.lang = voiceLanguage
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 5

      recognition.onstart = () => {
        setIsListening(true)
        setVoiceMessage(
          voiceLanguage === 'hi-IN'
            ? 'आदेश सुन रहा हूँ। अगला, दोबारा, या बुक करो कहें।'
            : 'Listening for commands. Say Next, Repeat, or Book first.'
        )
      }

      recognition.onresult = (event) => {
        const alternatives = Array.from(event.results[0] || [])
        let handled = false

        for (const alternative of alternatives) {
          const result = processVoiceTranscript(alternative.transcript)
          if (result.command) {
            handled = true
            break
          }
        }

        if (!handled) {
          setVoiceMessage(
            voiceLanguage === 'hi-IN'
              ? 'कृपया अगला, दोबारा, या बुक करो कहें।'
              : 'Please say Next, Repeat, or Book first.'
          )
        }
      }

      recognition.onerror = (event) => {
        console.error('Voice command recognition error:', event.error)
        if (event.error === 'not-allowed') {
          commandModeRef.current = false
          setVoiceMessage('Please allow microphone permission for voice commands.')
        }
      }

      recognition.onend = () => {
        setIsListening(false)
        if (commandModeRef.current && !speechActiveRef.current) {
          clearTimeout(commandRestartTimerRef.current)
          commandRestartTimerRef.current = setTimeout(startCommandListening, 500)
        }
      }

      recognitionRef.current = recognition
      recognition.start()
    } catch (err) {
      console.error('Unable to start voice command listening:', err)
      if (commandModeRef.current) {
        clearTimeout(commandRestartTimerRef.current)
        commandRestartTimerRef.current = setTimeout(startCommandListening, 1000)
      }
    }
  }

  const stopCommandListening = () => {
    commandModeRef.current = false
    clearTimeout(commandRestartTimerRef.current)
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  // PROFESSIONAL DETAILS FOR VOICE
  const getProviderSpeech = (provider, index) => {
    const providerName = provider.name || 'Professional'
    const providerCategory = provider.category || 'Home Service'
    const providerLocation = provider.location || ''

    const experience = provider.experience
    const price = provider.price
    const rating = provider.rating
    const reviews = provider.reviews

    if (voiceLanguage === 'hi-IN') {
      let message = `प्रोफेशनल नंबर ${index + 1}. `

      message += `${providerName} उपलब्ध हैं। `
      message += `सेवा ${providerCategory} है। `

      if (experience !== undefined && experience !== null && experience !== '') {
        message += `${experience} साल का अनुभव है। `
      }

      if (providerLocation) {
        message += `${providerLocation} में सेवाएं उपलब्ध हैं। `
      }

      if (price !== undefined && price !== null && price !== '') {
        message += `सर्विस चार्ज ${price} रुपये है। `
      }

      if (rating !== undefined && rating !== null && rating !== '') {
        message += `रेटिंग ${rating} है। `
      }

      if (reviews !== undefined && reviews !== null && reviews !== '') {
        message += `${reviews} ग्राहक समीक्षाएं हैं। `
      }

      return message
    }

    let message = `Professional number ${index + 1}. `

    message += `${providerName} is available. `
    message += `Service: ${providerCategory}. `

    if (experience !== undefined && experience !== null && experience !== '') {
      message += `Experience: ${experience} years. `
    }

    if (providerLocation) {
      message += `Location: ${providerLocation}. `
    }

    if (price !== undefined && price !== null && price !== '') {
      message += `Service charge: ${price} rupees. `
    }

    if (rating !== undefined && rating !== null && rating !== '') {
      message += `Customer rating: ${rating}. `
    }

    if (reviews !== undefined && reviews !== null && reviews !== '') {
      message += `${reviews} customer reviews. `
    }

    return message
  }

  // ANNOUNCE SEARCH RESULTS
  const announceProfessionals = async (results) => {
    if (!Array.isArray(results) || results.length === 0) {
      const message =
        voiceLanguage === 'hi-IN'
          ? 'क्षमा करें। आपकी खोज के लिए कोई प्रोफेशनल उपलब्ध नहीं है।'
          : 'Sorry. No professionals are available for your search.'

      setVoiceMessage(message)
      await speakText(message)
      return
    }

    voiceResultsRef.current = results
    voiceIndexRef.current = 0

    const total = results.length

    const introduction =
      voiceLanguage === 'hi-IN'
        ? `आपकी खोज के लिए ${total} प्रोफेशनल उपलब्ध हैं। अब उनके विवरण सुनिए।`
        : `${total} professionals are available. Now I will tell you their details.`

    setVoiceMessage(introduction)
    await speakText(introduction)

    if (speechCancelledRef.current) return

    for (let i = 0; i < Math.min(total, 3); i++) {
      if (speechCancelledRef.current) return

      const provider = results[i]
      const details = getProviderSpeech(provider, i)

      setVoiceMessage(
        `Reading details of ${provider.name || 'professional'}`
      )

      await speakText(details)

      if (speechCancelledRef.current) return

      voiceIndexRef.current = i + 1
    }

    const ending =
      voiceLanguage === 'hi-IN'
        ? 'विवरण पूरे हुए। और प्रोफेशनल सुनने के लिए अगला कहें। दोबारा सुनने के लिए दोबारा कहें। पहले प्रोफेशनल को बुक करने के लिए बुक करो कहें।'
        : 'That is the list so far. Say Next for more professionals, Repeat to hear the last details again, or Book first to open the first professional.'

    await speakText(ending)

    if (!speechCancelledRef.current) {
      commandModeRef.current = true
      setVoiceMessage(
        voiceLanguage === 'hi-IN'
          ? 'अब बोलें: अगला, दोबारा, या पहले प्रोफेशनल को बुक करो।'
          : 'Now say: Next, Repeat, or Book first.'
      )
      startCommandListening()
    }
  }

  // FILTER PROFESSIONALS
  const filteredProviders = useMemo(() => {
    const normalizedService = service.trim().toLowerCase()
    const normalizedLocation = location.trim().toLowerCase()
    const normalizedName = name.trim().toLowerCase()

    const serviceAliases =
      categoryAliases[normalizedService] || [normalizedService]

    let result = providers.filter(provider => {
      const providerCategory = String(provider.category || '')
        .trim()
        .toLowerCase()

      const providerLocation = String(provider.location || '')
        .trim()
        .toLowerCase()

      const providerName = String(provider.name || '')
        .trim()
        .toLowerCase()

      // If no service is selected, include every service category.
      const matchesService =
        !normalizedService ||
        serviceAliases.some(alias =>
          providerCategory.includes(alias) || alias.includes(providerCategory)
        )

      const matchesLocation =
        !normalizedLocation ||
        providerLocation.includes(normalizedLocation)

      const matchesName =
        !normalizedName ||
        providerName.includes(normalizedName)

      return matchesService && matchesLocation && matchesName
    })

    if (sortBy === 'rating') {
      result.sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      )
    }

    if (sortBy === 'price') {
      result.sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      )
    }

    return result
  }, [providers, service, location, name, sortBy])

  // AUTOMATIC ANNOUNCEMENT AFTER VOICE SEARCH
  useEffect(() => {
    if (loading || error || !announceResultsRef.current) return

    announceResultsRef.current = false

    const timer = setTimeout(() => {
      announceProfessionals(filteredProviders)
    }, 1000)

    return () => clearTimeout(timer)
  }, [loading, error, filteredProviders])

  // PROCESS VOICE TRANSCRIPT
  const processVoiceTranscript = (transcript) => {
    const spokenText = transcript.toLowerCase().trim()

    // NEXT COMMAND
    if (
      /\b(next|next professional)\b/i.test(spokenText) ||
      spokenText.includes('अगला') ||
      spokenText.includes('अगली') ||
      spokenText.includes('नेक्स्ट')
    ) {
      const index = voiceIndexRef.current
      const results = voiceResultsRef.current

      if (index < results.length) {
        const nextMessage = getProviderSpeech(results[index], index)

        voiceIndexRef.current = index + 1
        speakText(nextMessage)
      } else {
        const message =
          voiceLanguage === 'hi-IN'
            ? 'और कोई प्रोफेशनल उपलब्ध नहीं है।'
            : 'There are no more professionals.'

        speakText(message)
      }

      return { command: true }
    }

    // REPEAT COMMAND
    if (
      /\brepeat\b/i.test(spokenText) ||
      spokenText.includes('दोबारा') ||
      spokenText.includes('फिर से') ||
      spokenText.includes('फिर बताओ')
    ) {
      if (lastSpokenTextRef.current) {
        speakText(lastSpokenTextRef.current)
      }

      return { command: true }
    }

    // STOP COMMAND
    if (
      /\bstop\b/i.test(spokenText) ||
      spokenText.includes('रुको') ||
      spokenText.includes('रुक जाओ') ||
      spokenText.includes('बंद करो')
    ) {
      stopCommandListening()
      stopSpeaking()
      setVoiceMessage('Voice announcement stopped.')
      return { command: true }
    }

    // BOOK FIRST PROFESSIONAL
    if (
      spokenText.includes('book first') ||
      spokenText.includes('book the first') ||
      (spokenText.includes('book') && spokenText.includes('professional')) ||
      spokenText.includes('पहला प्रोफेशनल') ||
      spokenText.includes('पहले प्रोफेशनल') ||
      spokenText.includes('प्रोफेशनल को बुक') ||
      spokenText.includes('बुक करो') ||
      spokenText.includes('बुक कर')
    ) {
      const firstProvider = voiceResultsRef.current[0]

      if (firstProvider?.id) {
        stopCommandListening()
        stopSpeaking()
        navigate(`/provider/${firstProvider.id}`)
      } else {
        speakText('No professional is available.')
      }

      return { command: true }
    }

    let detectedService = ''
    let detectedLocation = ''

    // SERVICE MATCHING
    const matchedService = [...voiceServices]
      .sort((a, b) => {
        const aMatch = a.keywords.some(keyword =>
          spokenText.includes(keyword.toLowerCase())
        )

        const bMatch = b.keywords.some(keyword =>
          spokenText.includes(keyword.toLowerCase())
        )

        return Number(bMatch) - Number(aMatch)
      })
      .find(item =>
        item.keywords.some(keyword =>
          spokenText.includes(keyword.toLowerCase())
        )
      )

    if (matchedService) {
      detectedService = matchedService.category
    }

    // LOCATION MATCHING
    const matchedLocation = voiceLocations.find(item =>
      item.keywords.some(keyword =>
        spokenText.includes(keyword.toLowerCase())
      )
    )

    if (matchedLocation) {
      detectedLocation = matchedLocation.name
    }

    // ENGLISH LOCATION FALLBACK
    if (!detectedLocation) {
      const englishLocation = spokenText.match(
        /\b(?:in|at|near)\s+([a-z\s]+?)(?:\s+(?:for|please|find|search))?$/i
      )

      if (englishLocation) {
        detectedLocation = englishLocation[1].trim()
      }
    }

    if (!detectedService && !detectedLocation) {
      const cleanedName = transcript
        .replace(/find|search|professionals|professional/gi, '')
        .trim()

      if (cleanedName) {
        setSearchName(cleanedName)
      }
    } else {
      setSearchName('')
    }

    if (detectedService) {
      setSearchService(detectedService)
    }

    if (detectedLocation) {
      setSearchLocation(detectedLocation)
    }

    return {
      detectedService,
      detectedLocation,
      command: false
    }
  }

  // PARSE LANGUAGE CHOICE
  const parseLanguageChoice = (transcript) => {
    const text = String(transcript || '').toLowerCase().trim()

    // ENGLISH
    if (
      text.includes('english') ||
      /\b(one|1)\b/.test(text) ||
      text.includes('अंग्रेजी') ||
      text.includes('अंग्रेज़ी') ||
      text.includes('एक')
    ) {
      return 'en-IN'
    }

    // HINDI
    if (
      text.includes('hindi') ||
      text.includes('हिंदी') ||
      text.includes('हिन्दी') ||
      text.includes('दो') ||
      /\b(two|2)\b/.test(text)
    ) {
      return 'hi-IN'
    }

    return ''
  }

  // START LANGUAGE RECOGNITION ATTEMPT
  const startLanguageRecognitionAttempt = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition || !languageSelectionActiveRef.current) {
      return
    }

    const attempts = languageAttemptsRef.current
    const attemptIndex = languageAttemptIndexRef.current

    if (attemptIndex >= attempts.length) {
      languageSelectionActiveRef.current = false

      setIsListening(false)
      setIsSelectingLanguage(false)

      setVoiceMessage(
        'I could not understand your choice. Please use the language dropdown and try again.'
      )

      return
    }

    const recognitionLanguage = attempts[attemptIndex]

    try {
      const recognition = new SpeechRecognition()

      recognition.lang = recognitionLanguage
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 5

      recognition.onstart = () => {
        setIsListening(true)
        setIsSelectingLanguage(true)

        const messages = {
          'en-IN': 'Listening. Say one for English or two for Hindi.',
          'hi-IN': 'अपनी भाषा चुनें। एक या दो बोलें।'
        }

        setVoiceMessage(messages[recognitionLanguage])
      }

      recognition.onresult = (event) => {
        const alternatives = Array.from(event.results[0])

        console.log(
          'Language choice alternatives:',
          alternatives.map(item => item.transcript)
        )

        let selectedLanguage = ''

        for (const alternative of alternatives) {
          selectedLanguage = parseLanguageChoice(alternative.transcript)

          if (selectedLanguage) break
        }

        if (selectedLanguage) {
          languageSelectedRef.current = true
          languageSelectionActiveRef.current = false

          setVoiceLanguage(selectedLanguage)

          const confirmation = {
            'en-IN': 'English language selected.',
            'hi-IN': 'हिंदी भाषा चुनी गई है।'
          }

          setVoiceMessage(confirmation[selectedLanguage])

          console.log('Selected voice language:', selectedLanguage)
        } else {
          setVoiceMessage(
            'I could not understand. Please repeat your choice.'
          )
        }
      }

      recognition.onerror = (event) => {
        console.error('Language selection error:', event.error)

        if (event.error === 'not-allowed') {
          languageSelectionActiveRef.current = false

          setIsListening(false)
          setIsSelectingLanguage(false)

          setVoiceMessage('Please allow microphone permission.')
        }
      }

      recognition.onend = () => {
        setIsListening(false)

        if (
          languageSelectionActiveRef.current &&
          !languageSelectedRef.current
        ) {
          languageAttemptIndexRef.current += 1

          setTimeout(() => {
            startLanguageRecognitionAttempt()
          }, 500)
        } else {
          setIsSelectingLanguage(false)
        }
      }

      recognitionRef.current = recognition
      recognition.start()
    } catch (err) {
      console.error('Language recognition error:', err)

      languageAttemptIndexRef.current += 1

      setTimeout(() => {
        startLanguageRecognitionAttempt()
      }, 500)
    }
  }

  // SELECT LANGUAGE USING VOICE
  const selectLanguageByVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceMessage(
        'Voice recognition is not supported. Please use Google Chrome.'
      )
      return
    }

    if (isListening || isSpeaking) {
      setVoiceMessage('Please finish the current voice operation first.')
      return
    }

    stopSpeaking()

    recognitionRef.current?.stop()

    languageAttemptsRef.current = ['en-IN', 'hi-IN']
    languageAttemptIndexRef.current = 0
    languageSelectedRef.current = false
    languageSelectionActiveRef.current = true

    setIsSelectingLanguage(true)

    setVoiceMessage(
      'Choose your language: 1 for English or 2 for Hindi.'
    )

    const prompt =
      'Choose your language. Say one for English or two for Hindi.'

    const startRecognition = () => {
      startLanguageRecognitionAttempt()
    }

    if (window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(prompt)

      utterance.lang = 'en-IN'
      utterance.rate = 0.9

      utterance.onend = startRecognition
      utterance.onerror = startRecognition

      window.speechSynthesis.speak(utterance)
    } else {
      startRecognition()
    }
  }

  // START VOICE SEARCH
  const startVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceMessage(
        'Voice recognition is not supported. Please use Google Chrome.'
      )
      return
    }

    if (isSelectingLanguage) {
      setVoiceMessage('Please finish selecting your language first.')
      return
    }

    if (isListening) {
      commandModeRef.current = false
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    try {
      stopCommandListening()
      stopSpeaking()

      const recognition = new SpeechRecognition()

      recognition.lang = voiceLanguage
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 5

      recognition.onstart = () => {
        setIsListening(true)

        const messages = {
          'hi-IN': 'मैं सुन रहा हूँ। कृपया अपनी सेवा और स्थान बताएं।',
          'en-IN': 'Listening. Please tell me the service and location.'
        }

        setVoiceMessage(messages[voiceLanguage])
      }

      recognition.onresult = (event) => {
        const alternatives = Array.from(event.results[0])

        const transcript =
          alternatives.find(item => {
            const text = item.transcript.toLowerCase()

            return (
              voiceServices.some(service =>
                service.keywords.some(keyword =>
                  text.includes(keyword.toLowerCase())
                )
              ) ||
              voiceLocations.some(location =>
                location.keywords.some(keyword =>
                  text.includes(keyword.toLowerCase())
                )
              )
            )
          })?.transcript || alternatives[0].transcript

        console.log('Recognized transcript:', transcript)

        console.log(
          'Recognition alternatives:',
          alternatives.map(item => item.transcript)
        )

        setVoiceMessage(`Heard: ${transcript}`)

        const result = processVoiceTranscript(transcript)

        if (result.command) return

        const params = new URLSearchParams()

        if (result.detectedService) {
          params.set('service', result.detectedService)
        }

        if (result.detectedLocation) {
          params.set('location', result.detectedLocation)
        }

        if (!result.detectedService && !result.detectedLocation) {
          const cleanedName = transcript.trim()

          if (!cleanedName) {
            setVoiceMessage('I could not understand. Please try again.')
            return
          }

          params.set('name', cleanedName)
        }

        announceResultsRef.current = true

        setVoiceMessage('Searching for available professionals...')

        navigate(`/search?${params.toString()}`)
      }

      recognition.onerror = (event) => {
        setIsListening(false)

        console.error('Speech recognition error:', event.error)

        if (event.error === 'not-allowed') {
          setVoiceMessage(
            'Microphone permission denied. Please allow microphone access.'
          )
        } else if (event.error === 'no-speech') {
          setVoiceMessage('No speech detected. Please try again.')
        } else if (event.error === 'language-not-supported') {
          setVoiceMessage(
            'This language is not supported by your browser.'
          )
        } else {
          setVoiceMessage('Voice recognition failed. Please try again.')
        }
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
      recognition.start()
    } catch (err) {
      console.error(err)
      setIsListening(false)
      setVoiceMessage('Unable to start microphone. Please try again.')
    }
  }

  // CLEAN UP WHEN LEAVING
  useEffect(() => {
    return () => {
      languageSelectionActiveRef.current = false
      commandModeRef.current = false
      clearTimeout(commandRestartTimerRef.current)

      recognitionRef.current?.stop()

      if (window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // MANUAL SEARCH
  const handleSearch = (e) => {
    e.preventDefault()

    stopCommandListening()
    stopSpeaking()

    const params = new URLSearchParams()

    if (searchService.trim()) {
      params.set('service', searchService.trim())
    }

    if (searchLocation.trim()) {
      params.set('location', searchLocation.trim())
    }

    if (searchName.trim()) {
      params.set('name', searchName.trim())
    }

    announceResultsRef.current = false

    navigate(`/search?${params.toString()}`)
  }

  // CLEAR SEARCH
  const clearSearch = () => {
    stopCommandListening()
    stopSpeaking()

    setSearchName('')
    setSearchLocation('')
    setSearchService('')
    setSortBy('default')
    setVoiceMessage('')

    voiceResultsRef.current = []
    voiceIndexRef.current = 0
    announceResultsRef.current = false

    navigate('/search')
  }

  const hasFilters = service || location || name

  return (
    <>
      <style>{`
        .sc-search-page {
          min-height: 100vh;
          background: #f5f7ff;
          padding-bottom: 85px;
        }

        .sc-search-hero {
          position: relative;
          overflow: hidden;
          padding: 75px 0 125px;
          background: linear-gradient(120deg, #111c4e, #303c91, #6552c7);
        }

        .sc-search-hero::before {
          content: '';
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,.13);
          top: -220px;
          right: -60px;
        }

        .sc-search-hero::after {
          content: '';
          position: absolute;
          width: 320px;
          height: 320px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,.12);
          bottom: -220px;
          left: 5%;
        }

        .sc-search-hero-content {
          position: relative;
          z-index: 1;
        }

        .sc-search-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #e0e7ff;
          background: rgba(255,255,255,.12);
          border: 1px solid rgba(255,255,255,.18);
          padding: 9px 17px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 1px;
        }

        .sc-search-heading {
          color: white;
          font-size: clamp(32px, 5vw, 49px);
          font-weight: 850;
          letter-spacing: -1.8px;
          line-height: 1.2;
          margin-top: 22px;
        }

        .sc-search-heading span {
          color: #c4b5fd;
        }

        .sc-search-description {
          color: #dbe3ff;
          font-size: 15px;
          line-height: 1.8;
          max-width: 590px;
          margin: 17px auto 0;
        }

        .sc-search-wrapper {
          position: relative;
          z-index: 2;
          margin-top: -70px;
        }

        .sc-search-panel {
          background: white;
          padding: 32px;
          border-radius: 22px;
          border: 1px solid #e8eaf5;
          box-shadow: 0 22px 55px rgba(25, 35, 90, .13);
        }

        .sc-search-panel-title {
          color: #172554;
          font-size: 18px;
          font-weight: 800;
        }

        .sc-search-panel-subtitle {
          color: #94a3b8;
          font-size: 12px;
        }

        .sc-search-label {
          display: block;
          color: #334155;
          font-size: 12px;
          font-weight: 750;
          margin-bottom: 10px;
        }

        .sc-search-field {
          display: flex;
          align-items: center;
          height: 54px;
          padding: 0 15px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #f8faff;
          transition: all .25s ease;
        }

        .sc-search-field:focus-within {
          border-color: #6366f1;
          background: white;
          box-shadow: 0 0 0 4px rgba(99,102,241,.10);
        }

        .sc-search-field i {
          color: #6366f1;
          font-size: 19px;
          margin-right: 12px;
        }

        .sc-search-field input,
        .sc-search-field select {
          width: 100%;
          height: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #334155;
          font-size: 13px;
          min-width: 0;
        }

        .sc-search-field input::placeholder {
          color: #a0aabd;
        }

        .sc-search-submit {
          height: 54px;
          width: 100%;
          border: none;
          border-radius: 12px;
          background: linear-gradient(120deg, #4338ca, #7c3aed);
          color: white;
          font-weight: 750;
          font-size: 14px;
          transition: all .3s ease;
          box-shadow: 0 8px 18px rgba(79,70,229,.19);
        }

        .sc-search-submit:hover {
          transform: translateY(-3px);
          box-shadow: 0 13px 25px rgba(79,70,229,.28);
        }

        .sc-search-clear {
          border: none;
          background: transparent;
          color: #64748b;
          font-size: 12px;
          font-weight: 700;
          transition: .2s;
        }

        .sc-search-clear:hover {
          color: #4f46e5;
        }

        .sc-quick-categories {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-top: 24px;
        }

        .sc-quick-label {
          font-size: 12px;
          color: #64748b;
          font-weight: 700;
          margin-right: 4px;
        }

        .sc-category-chip {
          padding: 8px 14px;
          border-radius: 30px;
          border: 1px solid #e5e7eb;
          background: white;
          color: #475569;
          font-size: 11px;
          font-weight: 650;
          transition: all .2s ease;
          cursor: pointer;
        }

        .sc-category-chip:hover,
        .sc-category-chip.active {
          background: #eeefff;
          border-color: #a5b4fc;
          color: #5145cd;
          transform: translateY(-2px);
        }

        .sc-voice-panel {
          margin-top: 25px;
          padding: 20px;
          border: 1px solid #e5e7f5;
          border-radius: 15px;
          background: linear-gradient(110deg, #f8faff, #f5f3ff);
        }
          /* VOICE SEARCH PAGE DESIGN */
.sc-search-panel.voice-mode .sc-voice-panel {
  margin-top: 0;
  padding: 35px;
  border-radius: 20px;
  border: 1px solid #dcdfff;
  background: linear-gradient(135deg, #f5f6ff, #f3edff);
  text-align: center;
}

.sc-search-panel.voice-mode .sc-voice-icon {
  width: 70px;
  height: 70px;
  margin: 0 auto 15px;
  font-size: 30px;
  border-radius: 50%;
}

.sc-search-panel.voice-mode .sc-voice-panel .row {
  justify-content: center;
}

.sc-search-panel.voice-mode .sc-voice-button {
  min-height: 55px;
  max-width: 300px;
}

.sc-search-panel.voice-mode .sc-voice-language {
  max-width: 300px;
}

        .sc-voice-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 14px;
          background: #e0e7ff;
          color: #4f46e5;
          font-size: 21px;
        }

        .sc-voice-title {
          color: #172554;
          font-size: 14px;
          font-weight: 800;
        }

        .sc-voice-description {
          color: #64748b;
          font-size: 12px;
          margin-top: 4px;
          line-height: 1.6;
        }

        .sc-voice-language {
          height: 44px;
          padding: 0 12px;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          background: white;
          color: #475569;
          font-size: 13px;
          outline: none;
        }

        .sc-voice-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          min-height: 48px;
          padding: 10px 17px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(120deg, #4338ca, #7c3aed);
          color: white;
          font-size: 13px;
          font-weight: 750;
          transition: all .25s ease;
        }

        .sc-voice-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 7px 17px rgba(79,70,229,.22);
        }

        .sc-voice-button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .sc-voice-button.listening {
          background: linear-gradient(120deg, #dc2626, #f43f5e);
          animation: scVoicePulse 1.4s infinite;
        }

        .sc-voice-button i {
          font-size: 19px;
        }

        .sc-voice-button:focus-visible {
          outline: 3px solid #a5b4fc;
          outline-offset: 3px;
        }

        .sc-language-voice-button {
          background: white;
          color: #5145cd;
          border: 1px solid #c7d2fe;
        }

        .sc-language-voice-button:hover:not(:disabled) {
          background: #eeefff;
          box-shadow: 0 7px 17px rgba(79,70,229,.10);
        }

        @keyframes scVoicePulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(239,68,68,.25);
          }
          50% {
            box-shadow: 0 0 0 9px rgba(239,68,68,0);
          }
        }

        .sc-voice-message {
          color: #5145cd;
          font-size: 13px;
          line-height: 1.7;
          margin-top: 14px;
          overflow-wrap: anywhere;
        }

        .sc-voice-status {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          color: #64748b;
          font-size: 12px;
        }

        .sc-results-toolbar {
          margin-top: 45px;
          margin-bottom: 25px;
        }

        .sc-results-title {
          color: #172554;
          font-weight: 850;
          font-size: 21px;
        }

        .sc-results-description {
          color: #94a3b8;
          font-size: 13px;
        }

        .sc-results-count {
          display: inline-flex;
          align-items: center;
          padding: 9px 15px;
          border-radius: 30px;
          background: #eeefff;
          color: #5145cd;
          font-size: 12px;
          font-weight: 750;
        }

        .sc-sort-select {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 13px;
          color: #475569;
          background: white;
          font-size: 12px;
          outline: none;
        }

        .sc-sort-select:focus {
          border-color: #6366f1;
        }

        .sc-search-loading {
          text-align: center;
          padding: 70px 15px;
          color: #64748b;
        }

        .sc-empty-state {
          background: white;
          border: 1px solid #e8edf7;
          border-radius: 22px;
          padding: 65px 20px;
          text-align: center;
        }

        .sc-empty-icon {
          width: 85px;
          height: 85px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: auto;
          border-radius: 25px;
          background: #eef2ff;
          color: #6366f1;
          font-size: 36px;
        }

        .sc-empty-button {
          border: none;
          border-radius: 10px;
          padding: 12px 22px;
          background: #4f46e5;
          color: white;
          font-weight: 700;
        }

        @media(max-width:768px) {
          .sc-search-hero {
            padding: 55px 0 110px;
          }

          .sc-search-panel {
            padding: 22px 18px;
          }

          .sc-search-wrapper {
            margin-top: -65px;
          }

          .sc-results-toolbar {
            margin-top: 35px;
          }

          .sc-voice-button {
            width: 100%;
          }
        }
          /* SEPARATE SEARCH MODES */

/* Normal search: hide voice assistant */
.sc-search-panel.normal-mode .sc-voice-panel {
  display: none;
}

/* Voice search: hide normal search heading and quick categories */
.sc-search-panel.voice-mode > .d-flex.justify-content-between {
  display: none !important;
}

.sc-search-panel.voice-mode .sc-quick-categories {
  display: none;
}

/* Give voice search more space */
.sc-search-panel.voice-mode {
  max-width: 750px;
  margin: auto;
}
          /* CARDS ONLY VIEW */
.sc-search-page.sc-cards-only .sc-search-hero,
.sc-search-page.sc-cards-only .sc-search-panel,
.sc-search-page.sc-cards-only .sc-results-toolbar {
  display: none;
}

.sc-search-page.sc-cards-only .sc-search-wrapper {
  margin-top: 0;
  padding-top: 35px;
}
      `}</style>

     <section className={`sc-search-page ${viewOnlyCards ? 'sc-cards-only' : ''}`}>
        <div className="sc-search-hero">
          <div className="container text-center sc-search-hero-content">
            <span className="sc-search-eyebrow">
              <i className="bi bi-stars"></i>
              SKILLCONNECT MARKETPLACE
            </span>

            <h1 className="sc-search-heading">
              Find the Right Expert <br />
              for Your <span>Home</span>
            </h1>

            <p className="sc-search-description">
              Connect with trusted professionals, compare services
              and find the right expert for every home need.
            </p>
          </div>
        </div>

        <div className="container sc-search-wrapper">
         <div className={`sc-search-panel ${voiceMode ? 'voice-mode' : 'normal-mode'}`}>
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div>
                <h5 className="sc-search-panel-title mb-1">
                  <i className="bi bi-search text-primary me-2"></i>
                  Search Professionals
                </h5>

                <p className="sc-search-panel-subtitle mb-0">
                  Choose your preferences to find the right professional.
                </p>
              </div>

              <button
                type="button"
                className="sc-search-clear"
                onClick={clearSearch}
              >
                <i className="bi bi-arrow-counterclockwise me-1"></i>
                Reset
              </button>
            </div>

           <form
  onSubmit={handleSearch}
  style={{ display: voiceMode ? 'none' : 'block' }}
>

              <div className="row g-3 align-items-end">
                <div className="col-lg-4 col-md-6">
                  <label className="sc-search-label">
                    PROFESSIONAL NAME
                  </label>

                  <div className="sc-search-field">
                    <i className="bi bi-person"></i>

                    <input
                      type="text"
                      placeholder="Who are you looking for?"
                      value={searchName}
                      onChange={e => setSearchName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-lg-3 col-md-6">
                  <label className="sc-search-label">
                    YOUR LOCATION
                  </label>

                  <div className="sc-search-field">
                    <i className="bi bi-geo-alt"></i>

                    <input
                      type="text"
                      placeholder="Enter city or area"
                      value={searchLocation}
                      onChange={e => setSearchLocation(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-lg-3 col-md-6">
                  <label className="sc-search-label">
                    SERVICE CATEGORY
                  </label>

                  <div className="sc-search-field">
                    <i className="bi bi-grid"></i>

                    <select
                      value={searchService}
                      onChange={e => setSearchService(e.target.value)}
                    >
                      <option value="">All Services</option>

                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-lg-2 col-md-6">
                  <button type="submit" className="sc-search-submit">
                    <i className="bi bi-search me-2"></i>
                    Find Now
                  </button>
                </div>
              </div>
            </form>

            {/* VOICE ASSISTANT */}
            <div className="sc-voice-panel">
              <div className="row align-items-center g-3">
                <div className="col-lg-5">
                  <div className="d-flex align-items-center gap-3">
                    <div className="sc-voice-icon">
                      <i className="bi bi-mic-fill"></i>
                    </div>

                    <div>
                      <div className="sc-voice-title">
                        Voice Search Assistant
                      </div>

                      <div className="sc-voice-description">
                        Speak in English or Hindi.
                        Professionals will be announced aloud.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-3 col-md-5">
                  <select
                    className="sc-voice-language w-100"
                    value={voiceLanguage}
                    onChange={e => {
                      stopSpeaking()
                      setVoiceLanguage(e.target.value)
                    }}
                    disabled={isListening || isSpeaking}
                    aria-label="Voice search language"
                  >
                    <option value="en-IN">1 - English</option>
                    <option value="hi-IN">2 - हिन्दी (Hindi)</option>
                  </select>
                </div>

                <div className="col-lg-4 col-md-7">
                  <button
                    type="button"
                    className={`sc-voice-button ${
                      isListening && !isSelectingLanguage ? 'listening' : ''
                    }`}
                    onClick={startVoiceSearch}
                    aria-label={
                      isListening ? 'Stop listening' : 'Start voice search'
                    }
                    disabled={isSelectingLanguage}
                  >
                    <i
                      className={`bi ${
                        isListening && !isSelectingLanguage
                          ? 'bi-stop-circle-fill'
                          : 'bi-mic-fill'
                      }`}
                    ></i>

                    {isListening && !isSelectingLanguage
                      ? 'Stop Listening'
                      : 'Start Voice Search'}
                  </button>
                </div>

                <div className="col-12">
                  <button
                    type="button"
                    className="sc-voice-button sc-language-voice-button"
                    onClick={selectLanguageByVoice}
                    disabled={isListening || isSpeaking}
                  >
                    <i className="bi bi-translate"></i>
                    Select Language by Voice
                  </button>

                  <div className="sc-voice-description mt-2">
                    Say <strong>1</strong> for English or
                    <strong> 2</strong> for Hindi.
                    You can also say the language name.
                  </div>
                </div>
              </div>

              {voiceMessage && (
                <div
                  className="sc-voice-message"
                  aria-live="polite"
                  role="status"
                >
                  <i className="bi bi-info-circle me-2"></i>
                  {voiceMessage}
                </div>
              )}

              <div className="sc-voice-status">
                <i className="bi bi-volume-up-fill"></i>

                {isSelectingLanguage
                  ? 'Selecting your language...'
                  : isListening
                    ? 'Listening to your voice...'
                    : isSpeaking
                      ? 'Assistant is speaking...'
                      : 'Voice commands: Next, Repeat, Stop, Book first professional.'}
              </div>
            </div>

            {/* QUICK CATEGORIES */}
            <div className="sc-quick-categories">
              <span className="sc-quick-label">Popular:</span>

              {categories.map(category => (
                <button
                  key={category}
                  type="button"
                  className={`sc-category-chip ${
                    searchService.toLowerCase() === category.toLowerCase()
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => setSearchService(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="sc-search-loading">
              <div className="spinner-border text-primary"></div>

              <p className="mt-3">
                Finding trusted professionals...
              </p>
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div className="alert alert-danger mt-4">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}
            </div>
          )}

          {/* RESULTS */}
          {!loading && !error && (
            <>
              <div className="sc-results-toolbar">
                <div className="row align-items-center g-3">
                  <div className="col-md-6">
                    <h4 className="sc-results-title mb-1">
                      {hasFilters
                        ? 'Matching Professionals'
                        : 'Explore Professionals'}
                    </h4>

                    <p className="sc-results-description mb-0">
                      {filteredProviders.length} trusted professionals found
                    </p>
                  </div>

                  <div className="col-md-6 d-flex align-items-center justify-content-md-end gap-3 flex-wrap">
                    <span className="sc-results-count">
                      <i className="bi bi-people-fill me-2"></i>
                      {filteredProviders.length} Results
                    </span>

                    <select
                      className="sc-sort-select"
                      value={sortBy}
                      onChange={e => setSortBy(e.target.value)}
                    >
                      <option value="default">Sort: Default</option>
                      <option value="rating">Highest Rated</option>
                      <option value="price">Lowest Price</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredProviders.length > 0 ? (
                <div className="row g-4">
                  {filteredProviders.map(provider => (
                    <ProviderCard
                      key={provider.id}
                      provider={provider}
                    />
                  ))}
                </div>
              ) : (
                <div className="sc-empty-state">
                  <div className="sc-empty-icon">
                    <i className="bi bi-search"></i>
                  </div>

                  <h4 className="fw-bold mt-4">
                    No Professionals Found
                  </h4>

                  <p className="text-secondary mb-4">
                    We couldn't find a matching professional.
                    Try another category or location.
                  </p>

                  <button
                    className="sc-empty-button"
                    onClick={clearSearch}
                  >
                    <i className="bi bi-arrow-counterclockwise me-2"></i>
                    View All Professionals
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}

export default SearchResults

