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

  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchName, setSearchName] = useState(name)
  const [searchLocation, setSearchLocation] = useState(location)
  const [searchService, setSearchService] = useState(service)
  const [sortBy, setSortBy] = useState('default')

  const [voiceLanguage, setVoiceLanguage] = useState('en-IN')
  const [isListening, setIsListening] = useState(false)
  const [voiceMessage, setVoiceMessage] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)

  const recognitionRef = useRef(null)
  const audioRef = useRef(null)
  const audioUrlRef = useRef(null)
  const speechResolverRef = useRef(null)

  const announceResultsRef = useRef(false)
  const voiceResultsRef = useRef([])
  const voiceIndexRef = useRef(0)
  const lastSpokenTextRef = useRef('')
  const speechCancelledRef = useRef(false)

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

  const categoryMapping = {
    electrical: 'electrician',
    plumbing: 'plumber',
    carpentry: 'carpenter',
    'home cleaning': 'cleaning'
  }

  const voiceServices = [
    {
      category: 'Electrical',
      keywords: [
        'electrician', 'electrical', 'electric',
        'ఎలక్ట్రీషియన్', 'ఎలక్ట్రిషియన్',
        'విద్యుత్', 'కరెంట్',
        'इलेक्ट्रीशियन', 'बिजली'
      ]
    },
    {
      category: 'Plumbing',
      keywords: [
        'plumber', 'plumbing',
        'ప్లంబర్', 'పైపులు', 'నీటి పైపులు',
        'प्लंबर', 'प्लंबिंग'
      ]
    },
    {
      category: 'Carpentry',
      keywords: [
        'carpenter', 'carpentry',
        'కార్పెంటర్', 'వడ్రంగి',
        'बढ़ई', 'कारपेंटर'
      ]
    },
    {
      category: 'Home Cleaning',
      keywords: [
        'cleaning', 'cleaner', 'home cleaning',
        'క్లీనింగ్', 'ఇంటి శుభ్రత', 'ఇల్లు శుభ్రం',
        'सफाई', 'क्लीनिंग'
      ]
    },
    {
      category: 'AC Repair',
      keywords: [
        'ac repair', 'air conditioner', 'ac service',
        'ఏసీ', 'ఏసీ రిపేర్', 'ఎయిర్ కండిషనర్',
        'एसी', 'एसी रिपेयर'
      ]
    },
    {
      category: 'Painting',
      keywords: [
        'painting', 'painter',
        'పెయింటింగ్', 'పెయింటర్', 'పెయింట్',
        'पेंटिंग', 'पेंटर'
      ]
    },
    {
      category: 'Appliance Repair',
      keywords: [
        'appliance repair', 'washing machine',
        'refrigerator repair', 'అప్లయన్స్',
        'వాషింగ్ మెషిన్', 'ఫ్రిజ్',
        'उपकरण मरम्मत', 'वॉशिंग मशीन'
      ]
    },
    {
      category: 'Gardening',
      keywords: [
        'gardening', 'gardener', 'garden',
        'గార్డెనింగ్', 'తోట', 'మొక్కలు',
        'बागवानी', 'माली'
      ]
    }
  ]

  const voiceLocations = [
    {
      name: 'Hyderabad',
      keywords: ['hyderabad', 'హైదరాబాద్', 'హైదరాబాదు', 'हैदराबाद']
    },
    {
      name: 'Kukatpally',
      keywords: ['kukatpally', 'కూకట్‌పల్లి', 'కూకట్ పల్లి', 'कुकटपल्ली']
    },
    {
      name: 'Secunderabad',
      keywords: ['secunderabad', 'సికింద్రాబాద్', 'सिकंदराबाद']
    },
    {
      name: 'Guntur',
      keywords: ['guntur', 'గుంటూరు', 'गुंटूर']
    },
    {
      name: 'Vijayawada',
      keywords: ['vijayawada', 'విజయవాడ', 'विजयवाड़ा']
    },
    {
      name: 'Madhapur',
      keywords: ['madhapur', 'మాదాపూర్', 'माधापुर']
    },
    {
      name: 'Ameerpet',
      keywords: ['ameerpet', 'అమీర్‌పేట్', 'అమీర్ పేట్', 'अमीरपेट']
    }
  ]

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
        setProviders(data)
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

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }

    if (audioRef.current) {
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current.pause()
      audioRef.current = null
    }

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current)
      audioUrlRef.current = null
    }

    if (speechResolverRef.current) {
      speechResolverRef.current()
      speechResolverRef.current = null
    }

    setIsSpeaking(false)
  }

  // TEXT TO SPEECH
  const speakText = async (text) => {
    if (!text) return

    stopSpeaking()

    speechCancelledRef.current = false
    lastSpokenTextRef.current = text
    setIsSpeaking(true)

    // TELUGU: SONEX LABS
    if (voiceLanguage === 'te-IN') {
      try {
        const response = await fetch(
          'http://localhost:5000/api/telugu-tts',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
          }
        )

        if (!response.ok) {
          throw new Error('Telugu voice service failed')
        }

        if (speechCancelledRef.current) return

        const audioBlob = await response.blob()
        const audioUrl = URL.createObjectURL(audioBlob)

        audioUrlRef.current = audioUrl

        const audio = new Audio(audioUrl)
        audioRef.current = audio

        await new Promise((resolve, reject) => {
          speechResolverRef.current = resolve

          audio.onended = () => {
            speechResolverRef.current = null
            resolve()
          }

          audio.onerror = () => {
            speechResolverRef.current = null
            reject(new Error('Unable to play Telugu audio'))
          }

          audio.play().catch(reject)
        })

        if (audioUrlRef.current === audioUrl) {
          URL.revokeObjectURL(audioUrl)
          audioUrlRef.current = null
        }

        audioRef.current = null
        setIsSpeaking(false)
      } catch (err) {
        console.error('Telugu TTS error:', err)
        setIsSpeaking(false)

        if (!speechCancelledRef.current) {
          setVoiceMessage(
            'Telugu voice is temporarily unavailable. Please check the backend server.'
          )
        }
      }

      return
    }

    // ENGLISH AND HINDI: BROWSER SPEECH
    if (!window.speechSynthesis) {
      setIsSpeaking(false)
      setVoiceMessage('Speech output is not supported in this browser.')
      return
    }

    await new Promise(resolve => {
      const utterance = new SpeechSynthesisUtterance(text)

      utterance.lang = voiceLanguage
      utterance.rate = 0.9
      utterance.pitch = 1

      speechResolverRef.current = resolve

      utterance.onend = () => {
        speechResolverRef.current = null
        setIsSpeaking(false)
        resolve()
      }

      utterance.onerror = () => {
        speechResolverRef.current = null
        setIsSpeaking(false)
        resolve()
      }

      window.speechSynthesis.speak(utterance)
    })
  }

  // PROFESSIONAL DETAILS FOR VOICE
  const getProviderSpeech = (provider, index) => {
    const providerName = provider.name || 'Professional'
    const providerCategory = provider.category || 'Home service'
    const experience = provider.experience || 'Not specified'
    const price = provider.price
    const rating = provider.rating
    const providerLocation = provider.location || 'Location not specified'

    if (voiceLanguage === 'te-IN') {
      return (
        `${index + 1}వ ప్రొఫెషనల్. ` +
        `పేరు ${providerName}. ` +
        `సేవ ${providerCategory}. ` +
        `అనుభవం ${experience}. ` +
        `ప్రాంతం ${providerLocation}. ` +
        (price != null ? `ధర ${price} రూపాయలు. ` : '') +
        (rating != null ? `రేటింగ్ ${rating}. ` : '')
      )
    }

    if (voiceLanguage === 'hi-IN') {
      return (
        `प्रोफेशनल नंबर ${index + 1}. ` +
        `नाम ${providerName}. ` +
        `सेवा ${providerCategory}. ` +
        `अनुभव ${experience}. ` +
        `स्थान ${providerLocation}. ` +
        (price != null ? `कीमत ${price} रुपये. ` : '') +
        (rating != null ? `रेटिंग ${rating}. ` : '')
      )
    }

    return (
      `Professional number ${index + 1}. ` +
      `Name: ${providerName}. ` +
      `Service: ${providerCategory}. ` +
      `Experience: ${experience}. ` +
      `Location: ${providerLocation}. ` +
      (price != null ? `Price: ${price} rupees. ` : '') +
      (rating != null ? `Rating: ${rating}. ` : '')
    )
  }

  // ANNOUNCE SEARCH RESULTS
  const announceProfessionals = async (results) => {
    if (!results.length) {
      const message =
        voiceLanguage === 'te-IN'
          ? 'క్షమించండి. మీరు అడిగిన సేవకు ప్రస్తుతం ప్రొఫెషనల్స్ అందుబాటులో లేరు. మరో ప్రాంతం లేదా సేవ కోసం ప్రయత్నించండి.'
          : voiceLanguage === 'hi-IN'
            ? 'क्षमा करें। आपकी खोज के लिए अभी कोई प्रोफेशनल उपलब्ध नहीं है। कृपया दूसरी सेवा या स्थान चुनें।'
            : 'Sorry. No professionals are currently available for your search. Please try another service or location.'

      setVoiceMessage(message)
      await speakText(message)
      return
    }

    voiceResultsRef.current = results
    voiceIndexRef.current = 0

    const total = results.length

    const introduction =
      voiceLanguage === 'te-IN'
        ? `మీ శోధనకు ${total} మంది ప్రొఫెషనల్స్ అందుబాటులో ఉన్నారు. వారి వివరాలు చెబుతాను.`
        : voiceLanguage === 'hi-IN'
          ? `आपकी खोज के लिए ${total} प्रोफेशनल उपलब्ध हैं। उनके विवरण सुनिए।`
          : `${total} professionals are available for your search. Here are their details.`

    setVoiceMessage(
      `${total} professionals found. Reading their details aloud.`
    )

    await speakText(introduction)

    if (speechCancelledRef.current) return

    // Announce the first three professionals
    const firstThree = results.slice(0, 3)

    for (let i = 0; i < firstThree.length; i++) {
      if (speechCancelledRef.current) return

      await speakText(getProviderSpeech(firstThree[i], i))

      voiceIndexRef.current = i + 1
    }

    if (speechCancelledRef.current) return

    const ending =
      total > 3
        ? voiceLanguage === 'te-IN'
          ? 'మరిన్ని వివరాలు వినడానికి మైక్రోఫోన్ నొక్కి నెక్స్ట్ అని చెప్పండి.'
          : voiceLanguage === 'hi-IN'
            ? 'अगले प्रोफेशनल की जानकारी सुनने के लिए माइक्रोफोन दबाकर नेक्स्ट कहें।'
            : 'To hear the next professional, press the microphone and say next.'
        : voiceLanguage === 'te-IN'
          ? 'ప్రొఫెషనల్ వివరాలు పూర్తయ్యాయి. బుకింగ్ కొనసాగించడానికి ప్రొఫెషనల్ వివరాలను ఎంచుకోండి.'
          : voiceLanguage === 'hi-IN'
            ? 'सभी प्रोफेशनल की जानकारी पूरी हुई। बुकिंग जारी रखने के लिए प्रोफेशनल चुनें।'
            : 'That is all the available professional information. Select a professional to continue booking.'

    await speakText(ending)

    setVoiceMessage(
      `${total} professionals found. You can say Next, Repeat, or Stop.`
    )
  }

  // ---------------------------------------
  // FILTER PROFESSIONALS
  // ---------------------------------------

  const filteredProviders = useMemo(() => {
    const normalizedService = service.trim().toLowerCase()
    const normalizedLocation = location.trim().toLowerCase()
    const normalizedName = name.trim().toLowerCase()

    const searchCategory =
      categoryMapping[normalizedService] || normalizedService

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

      const matchesService =
        !searchCategory ||
        providerCategory.includes(searchCategory) ||
        searchCategory.includes(providerCategory)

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

  // IMPORTANT: This effect must be AFTER filteredProviders is declared.
  useEffect(() => {
    if (!loading && !error && announceResultsRef.current) {
      announceResultsRef.current = false

      const timer = setTimeout(() => {
        announceProfessionals(filteredProviders)
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [loading, error, filteredProviders])

  // PROCESS VOICE TRANSCRIPT
  const processVoiceTranscript = (transcript) => {
    const spokenText = transcript.toLowerCase().trim()

    // NEXT COMMAND
    if (
      /\b(next|next professional)\b/i.test(spokenText) ||
      spokenText.includes('నెక్స్ట్') ||
      spokenText.includes('తర్వాత') ||
      spokenText.includes('अगला')
    ) {
      const index = voiceIndexRef.current
      const results = voiceResultsRef.current

      if (index < results.length) {
        speakText(getProviderSpeech(results[index], index))
        voiceIndexRef.current = index + 1
      } else {
        const message =
          voiceLanguage === 'te-IN'
            ? 'ఇంకా ప్రొఫెషనల్స్ లేరు.'
            : voiceLanguage === 'hi-IN'
              ? 'और कोई प्रोफेशनल उपलब्ध नहीं है।'
              : 'There are no more professionals.'

        speakText(message)
      }

      return { command: true }
    }

    // REPEAT COMMAND
    if (
      /\brepeat\b/i.test(spokenText) ||
      spokenText.includes('మళ్ళీ') ||
      spokenText.includes('మళ్లీ') ||
      spokenText.includes('दोबारा')
    ) {
      if (lastSpokenTextRef.current) {
        speakText(lastSpokenTextRef.current)
      }

      return { command: true }
    }

    // STOP COMMAND
    if (
      /\bstop\b/i.test(spokenText) ||
      spokenText.includes('ఆపు') ||
      spokenText.includes('ఆపండి') ||
      spokenText.includes('रुको')
    ) {
      stopSpeaking()
      setVoiceMessage('Voice announcement stopped.')
      return { command: true }
    }

    // OPEN FIRST PROFESSIONAL
    if (
      spokenText.includes('book first') ||
      spokenText.includes('మొదటి ప్రొఫెషనల్') ||
      spokenText.includes('पहला प्रोफेशनल')
    ) {
      const firstProvider = voiceResultsRef.current[0]

      if (firstProvider?.id) {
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

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    try {
      stopSpeaking()

      const recognition = new SpeechRecognition()

      recognition.lang = voiceLanguage
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 5

      recognition.onstart = () => {
        setIsListening(true)

        const message =
          voiceLanguage === 'te-IN'
            ? 'వింటున్నాను. మీకు ఏ సేవ కావాలో చెప్పండి.'
            : voiceLanguage === 'hi-IN'
              ? 'मैं सुन रहा हूँ। कृपया अपनी सेवा और स्थान बताएं।'
              : 'Listening. Please tell me the service and location.'

        setVoiceMessage(message)
      }

      recognition.onresult = (event) => {
        const alternatives = Array.from(event.results[0])

        // Prefer an alternative containing a known service or location.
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

        // AUTOMATIC SEARCH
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
      recognitionRef.current?.stop()

      if (window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }

      if (audioRef.current) {
        audioRef.current.pause()
      }

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current)
      }
    }
  }, [])

  // MANUAL SEARCH
  const handleSearch = (e) => {
    e.preventDefault()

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

    navigate(`/search?${params.toString()}`)
  }

  const clearSearch = () => {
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

        .sc-voice-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 17px rgba(79,70,229,.22);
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
      `}</style>

      <section className="sc-search-page">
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
          <div className="sc-search-panel">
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

            <form onSubmit={handleSearch}>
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
                        Speak in Telugu, English or Hindi.
                        Professionals will be announced aloud.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-3 col-md-5">
                  <select
                    className="sc-voice-language w-100"
                    value={voiceLanguage}
                    onChange={e => setVoiceLanguage(e.target.value)}
                    disabled={isListening || isSpeaking}
                    aria-label="Voice search language"
                  >
                    <option value="en-IN">English</option>
                    <option value="te-IN">తెలుగు (Telugu)</option>
                    <option value="hi-IN">हिन्दी (Hindi)</option>
                  </select>
                </div>

                <div className="col-lg-4 col-md-7">
                  <button
                    type="button"
                    className={`sc-voice-button ${
                      isListening ? 'listening' : ''
                    }`}
                    onClick={startVoiceSearch}
                    aria-label={
                      isListening ? 'Stop listening' : 'Start voice search'
                    }
                  >
                    <i
                      className={`bi ${
                        isListening
                          ? 'bi-stop-circle-fill'
                          : 'bi-mic-fill'
                      }`}
                    ></i>

                    {isListening ? 'Stop Listening' : 'Start Voice Search'}
                  </button>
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

                {isListening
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