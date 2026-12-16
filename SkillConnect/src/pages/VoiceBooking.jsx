
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API_URL from '../services/api';
import './VoiceBooking.css';

function VoiceBooking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [language, setLanguage] = useState('en-IN');
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('');
  const [conversationStarted, setConversationStarted] = useState(false);

  const recognitionRef = useRef(null);
  const confirmationRef = useRef(null);
  const stepRef = useRef(0);
  const formDataRef = useRef({});

  const loggedInUser = JSON.parse(
    localStorage.getItem('loggedInUser') || '{}'
  );

  const [formData, setFormData] = useState({
    address: '',
    bookingDate: '',
    bookingTime: '',
    requirements: ''
  });

  const today = new Date().toISOString().split('T')[0];

  const questions = {
    'en-IN': [
      'Please tell me your complete service address.',
      'Which date would you like to book the service?',
      'What time would you prefer?',
      'Please tell me your service requirements.'
    ],
    'hi-IN': [
      'कृपया अपना पूरा पता बताएं।',
      'आप किस तारीख को सेवा बुक करना चाहते हैं?',
      'आपको किस समय सेवा चाहिए?',
      'कृपया अपनी सेवा की आवश्यकता बताएं।'
    ]
  };

  // Fetch professional details
  useEffect(() => {
    const fetchProvider = async () => {
      try {
        const response = await fetch(`${API_URL}/providers/${id}`);

        if (!response.ok) {
          throw new Error('Professional details not found.');
        }

        const data = await response.json();
        setProvider(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProvider();
  }, [id]);

  // Keep latest form data available to voice functions
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  // Stop recognition and speech when leaving page
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      confirmationRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Update form
  const updateField = (name, value) => {
    setFormData((previous) => {
      const updated = {
        ...previous,
        [name]: value
      };

      formDataRef.current = updated;
      return updated;
    });
  };

  // Text-to-speech
  const speak = (text, callback) => {
    if (!('speechSynthesis' in window)) {
      setVoiceMessage('Speech is not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.9;

    utterance.onstart = () => {
      setVoiceMessage('Speaking...');
    };

    utterance.onend = () => {
      if (callback) callback();
    };

    utterance.onerror = () => {
      setVoiceMessage('Unable to play voice. Please try again.');
    };

    window.speechSynthesis.speak(utterance);
  };

  // Parse spoken date
  const parseSpokenDate = (transcript) => {
    const text = transcript.toLowerCase();

    const numericDate = text.match(
      /\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/
    );

    if (numericDate) {
      const day = Number(numericDate[1]);
      const month = Number(numericDate[2]);
      const year = Number(numericDate[3]);

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      }
    }

    let parsedDate = null;

    if (text.includes('day after tomorrow')) {
      parsedDate = new Date();
      parsedDate.setDate(parsedDate.getDate() + 2);
    } else if (
      text.includes('tomorrow') ||
      text.includes('कल')
    ) {
      parsedDate = new Date();
      parsedDate.setDate(parsedDate.getDate() + 1);
    } else if (
      text.includes('today') ||
      text.includes('आज')
    ) {
      parsedDate = new Date();
    } else {
      const match = text.match(
        /\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(\d{4})\b/i
      );

      if (match) {
        parsedDate = new Date(
          `${match[2]} ${match[1]}, ${match[3]}`
        );
      }
    }

    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      return '';
    }

    return [
      parsedDate.getFullYear(),
      String(parsedDate.getMonth() + 1).padStart(2, '0'),
      String(parsedDate.getDate()).padStart(2, '0')
    ].join('-');
  };

  // Parse spoken time
  const parseSpokenTime = (transcript) => {
    const match = transcript.toLowerCase().match(
      /\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b/i
    );

    if (!match) return '';

    let hours = Number(match[1]);
    const minutes = Number(match[2] || 0);

    const period = match[3]
      .replace(/\./g, '')
      .toLowerCase();

    if (hours < 1 || hours > 12 || minutes > 59) {
      return '';
    }

    if (period === 'pm' && hours !== 12) hours += 12;
    if (period === 'am' && hours === 12) hours = 0;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  // Start microphone for a particular question
const listenForAnswer = (step) => {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setVoiceMessage(
      'Voice recognition is not supported. Please use Google Chrome.'
    );
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = language;
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  recognitionRef.current = recognition;

  setListening(true);
  setVoiceMessage('Listening... Please speak.');

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim();

    setVoiceMessage(`You said: ${transcript}`);

    let fieldName = '';
    let value = transcript;

    if (step === 0) {
      fieldName = 'address';

      if (value.length < 10) {
        setVoiceMessage('Please provide a complete address.');

        setTimeout(() => askQuestion(0), 1000);
        return;
      }
    }

    if (step === 1) {
      fieldName = 'bookingDate';
      value = parseSpokenDate(transcript);

      if (!value) {
        setVoiceMessage(
          'Sorry, I could not understand the date. Please try again.'
        );

        setTimeout(() => askQuestion(1), 1000);
        return;
      }

     if (value < today) {
  setVoiceMessage(
    'Wrong date. Please give a correct future date.'
  );

  speak(
    language === 'hi-IN'
      ? 'गलत तारीख। कृपया सही भविष्य की तारीख बताएं।'
      : 'Wrong date. Please give a correct future date.',
    () => listenForAnswer(1)
  );

  return;
}
    }

    if (step === 2) {
      fieldName = 'bookingTime';
      value = parseSpokenTime(transcript);

      if (!value) {
        setVoiceMessage(
          'Please tell me a valid time, for example 10 AM.'
        );

        setTimeout(() => askQuestion(2), 1000);
        return;
      }
    }

    if (step === 3) {
      fieldName = 'requirements';
    }

    updateField(fieldName, value);
    setListening(false);

    setTimeout(() => {
      if (step < 3) {
        askQuestion(step + 1);
      } else {
        finishConversation();
      }
    }, 700);
  };

  recognition.onerror = (event) => {
    setListening(false);

    if (event.error === 'not-allowed') {
      setVoiceMessage('Please allow microphone permission.');
    } else if (event.error === 'no-speech') {
      setVoiceMessage('No speech detected. Please try again.');

      setTimeout(() => askQuestion(step), 1000);
    } else {
      setVoiceMessage(`Voice error: ${event.error}`);
    }
  };

  recognition.onend = () => {
    setListening(false);
  };

  try {
    recognition.start();
  } catch (err) {
    setListening(false);
    setVoiceMessage('Unable to start microphone. Please try again.');
  }
};


  // Ask each question
  const askQuestion = (step) => {
    stepRef.current = step;

    const question = questions[language][step];

    speak(question, () => {
      listenForAnswer(step);
    });
  };

  // Start complete conversation
  const startVoiceBooking = () => {
    if (!('SpeechRecognition' in window) &&
        !('webkitSpeechRecognition' in window)) {
      setVoiceMessage(
        'Please open this page in Google Chrome to use voice booking.'
      );
      return;
    }

    window.speechSynthesis?.cancel();

    recognitionRef.current?.abort();

    setConversationStarted(true);
    setMessage('');

    setFormData({
      address: '',
      bookingDate: '',
      bookingTime: '',
      requirements: ''
    });

    formDataRef.current = {
      address: '',
      bookingDate: '',
      bookingTime: '',
      requirements: ''
    };

    askQuestion(0);
  };

  // Read complete booking summary and ask for confirmation
  const finishConversation = () => {
    const details = formDataRef.current;

    const summary = language === 'hi-IN'
      ? `आपकी बुकिंग की जानकारी। पता: ${details.address}। तारीख: ${details.bookingDate}। समय: ${details.bookingTime}। काम: ${details.requirements}। क्या आप इस बुकिंग की पुष्टि करना चाहते हैं? हाँ या नहीं कहें।`
      : `Here are your booking details. Your address is ${details.address}. Your booking date is ${details.bookingDate}. Your preferred time is ${details.bookingTime}. Your requirements are ${details.requirements}. Do you want to confirm this booking? Please say yes or no.`;

    speak(summary, () => {
      listenForConfirmation();
    });
  };

  // Listen for yes or no
  const listenForConfirmation = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    confirmationRef.current = recognition;

    setListening(true);
    setVoiceMessage('Listening for your confirmation...');

    recognition.onresult = async (event) => {
      const answer = event.results[0][0].transcript
        .toLowerCase()
        .trim();

      setListening(false);

      const confirmed =
        /\b(yes|yeah|yep|confirm|okay|ok)\b/.test(answer) ||
        answer.includes('हाँ') ||
        answer.includes('हां');

      const cancelled =
        /\b(no|nope|cancel|stop)\b/.test(answer) ||
        answer.includes('नहीं');

      if (confirmed) {
        speak(
          language === 'hi-IN'
            ? 'आपकी बुकिंग जमा की जा रही है।'
            : 'Thank you. Your booking is being submitted.'
        );

        await submitBooking();
      } else if (cancelled) {
        setVoiceMessage('Booking not confirmed.');

        speak(
          language === 'hi-IN'
            ? 'ठीक है। आपकी बुकिंग जमा नहीं की गई है। आप विवरण बदल सकते हैं।'
            : 'Okay. Your booking has not been submitted. You can change your details and try again.'
        );
      } else {
        setVoiceMessage('Please say Yes or No.');

        speak(
          language === 'hi-IN'
            ? 'कृपया हाँ या नहीं कहें।'
            : 'Please say yes or no.',
          listenForConfirmation
        );
      }
    };

    recognition.onerror = (event) => {
      setListening(false);

      setVoiceMessage(
        event.error === 'not-allowed'
          ? 'Please allow microphone permission.'
          : 'Could not hear your confirmation. Please try again.'
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch (err) {
      setListening(false);
      setVoiceMessage('Unable to start confirmation microphone.');
    }
  };

  // Manual form editing
  const handleChange = (event) => {
    updateField(event.target.name, event.target.value);
  };

  // Validate booking
  const validateForm = () => {
    if (localStorage.getItem('isLoggedIn') !== 'true') {
      setMessage('Please login before booking a service.');
      return false;
    }

    if (!loggedInUser.id) {
      setMessage('User information missing. Please login again.');
      return false;
    }

    if (
      loggedInUser.role &&
      loggedInUser.role.toLowerCase() !== 'customer'
    ) {
      setMessage('Only customers can book services.');
      return false;
    }

    const mobile =
      loggedInUser.mobile || loggedInUser.phone || '';

    if (!/^[6-9][0-9]{9}$/.test(String(mobile))) {
      setMessage('Please check your registered mobile number.');
      return false;
    }

    const details = formDataRef.current;

    if (details.address.trim().length < 10) {
      setMessage('Please enter a complete service address.');
      return false;
    }

    if (!details.bookingDate || details.bookingDate < today) {
      setMessage('Please select a valid booking date.');
      return false;
    }

    if (!details.bookingTime) {
      setMessage('Please select a booking time.');
      return false;
    }

    if (!provider) {
      setMessage('Professional details not available.');
      return false;
    }

    return true;
  };

  // Submit booking
  const submitBooking = async () => {
    if (!validateForm()) {
      speak(
        language === 'hi-IN'
          ? 'कृपया बुकिंग विवरण जांचें।'
          : 'Please check your booking details.'
      );
      return;
    }

    try {
      setSubmitting(true);
      setMessage('');

      const details = formDataRef.current;

      const mobile =
        loggedInUser.mobile || loggedInUser.phone || '';

      const bookingData = {
        customerName:
          loggedInUser.name ||
          loggedInUser.username ||
          'Customer',
        mobile: String(mobile),
        address: details.address.trim(),
        bookingDate: details.bookingDate,
        bookingTime: details.bookingTime,
        requirements: details.requirements.trim(),
        userId: loggedInUser.id,
        userName:
          loggedInUser.name ||
          loggedInUser.username ||
          'Customer',
        userEmail: loggedInUser.email || '',
        providerId: provider.id,
        providerName: provider.name,
        category: provider.category,
        price: provider.price,
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingData)
      });

      if (!response.ok) {
        throw new Error('Booking submission failed.');
      }

      setSuccess(true);
      setMessage('Your booking has been submitted successfully.');

      speak(
        language === 'hi-IN'
          ? 'आपकी बुकिंग सफलतापूर्वक पूरी हो गई है। धन्यवाद।'
          : 'Your booking has been submitted successfully. Thank you.'
      );
    } catch (err) {
      setMessage(err.message || 'Unable to submit booking.');

      speak(
        language === 'hi-IN'
          ? 'बुकिंग जमा नहीं हो पाई। कृपया दोबारा कोशिश करें।'
          : 'Booking could not be submitted. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="voice-booking-page text-center py-5">
        <div className="spinner-border text-primary" />
        <p>Loading booking details...</p>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="voice-booking-page p-4">
        <div className="alert alert-danger">{error}</div>
        <button
          className="btn btn-primary"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  // Success
  if (success) {
    return (
      <section className="voice-booking-page">
        <div className="container text-center py-5">
          <div className="card shadow p-5 mx-auto" style={{ maxWidth: '550px' }}>
            <i className="bi bi-check-circle-fill text-success display-1" />

            <h2 className="fw-bold mt-3">Booking Successful!</h2>

            <p className="text-muted">
              Your service booking has been submitted successfully.
            </p>

            <div className="d-flex justify-content-center gap-3 mt-3">
              <button
                className="btn btn-primary"
                onClick={() => navigate('/')}
              >
                Home
              </button>

              <button
                className="btn btn-outline-primary"
                onClick={() => navigate('/bookings')}
              >
                My Bookings
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="voice-booking-page">

      <div className="voice-heading">
        <h2>Voice Booking</h2>
        <p>Book your service through a simple voice conversation</p>
      </div>

      <div className="voice-layout">

        {/* LEFT SIDE - VOICE ASSISTANT */}
        <div className="voice-left-column">

          <div className="voice-assistant-card card shadow-sm">
            <div className="card-body text-center">

              <h4 className="fw-bold">Voice Assistant</h4>

              <p className="text-muted">
                Answer each question to complete your booking.
              </p>

              <div className="d-flex justify-content-center gap-2 mb-4">

                <button
                  type="button"
                  className={`btn ${language === 'en-IN' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setLanguage('en-IN')}
                  disabled={conversationStarted || listening}
                >
                  English
                </button>

                <button
                  type="button"
                  className={`btn ${language === 'hi-IN' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setLanguage('hi-IN')}
                  disabled={conversationStarted || listening}
                >
                  हिंदी
                </button>

              </div>

              <button
                type="button"
                className={`start-voice-btn ${listening ? 'listening' : ''}`}
                onClick={startVoiceBooking}
                disabled={listening || submitting}
              >
                <i className="bi bi-mic-fill" />
              </button>

              <h5 className="mt-3 fw-bold">
                {listening ? 'Listening...' : 'Start Voice Booking'}
              </h5>

              <p className="voice-status mt-2">
                {voiceMessage || 'Tap the microphone to start your booking conversation.'}
              </p>

              <div className="voice-example mt-3">
                <p className="fw-semibold mb-1">How it works</p>
                <small>
                  Address → Date → Time → Requirements → Confirmation
                </small>
              </div>

              <button
                type="button"
                className="btn btn-outline-primary mt-3"
                onClick={() => {
                  const details = formDataRef.current;

                  speak(
                    `Address: ${details.address || 'Not entered'}. Date: ${details.bookingDate || 'Not selected'}. Time: ${details.bookingTime || 'Not selected'}. Requirements: ${details.requirements || 'Not entered'}.`
                  );
                }}
              >
                <i className="bi bi-volume-up-fill me-2" />
                Read My Details
              </button>

            </div>
          </div>

        </div>

        {/* RIGHT SIDE - BOOKING FORM */}
        <div className="voice-right-column">

          <div className="booking-form-card card shadow-sm">

            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-calendar-check me-2" />
                Complete Your Booking
              </h5>
            </div>

            <div className="card-body">

              <div className="professional-card mb-3">
                <h6 className="fw-bold mb-1">
                  {provider?.name}
                </h6>

                <p className="mb-1">{provider?.category}</p>

                <p className="mb-0">
                  Service Price: ₹{provider?.price}
                </p>
              </div>

              <div className="row">

                <div className="col-md-6 mb-3">
                  <label className="form-label">Customer Name</label>

                  <input
                    type="text"
                    className="form-control"
                    value={
                      loggedInUser.name ||
                      loggedInUser.username ||
                      ''
                    }
                    readOnly
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Mobile Number</label>

                  <input
                    type="text"
                    className="form-control"
                    value={
                      loggedInUser.mobile ||
                      loggedInUser.phone ||
                      ''
                    }
                    readOnly
                  />
                </div>

              </div>

              <div className="mb-3">
                <label className="form-label">Service Address *</label>

                <textarea
                  name="address"
                  className="form-control"
                  rows="2"
                  placeholder="Your service address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="row">

                <div className="col-md-6 mb-3">
                  <label className="form-label">Booking Date *</label>

                  <input
                    type="date"
                    name="bookingDate"
                    className="form-control"
                    min={today}
                    value={formData.bookingDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Booking Time *</label>

                  <input
                    type="time"
                    name="bookingTime"
                    className="form-control"
                    value={formData.bookingTime}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <div className="mb-3">
                <label className="form-label">
                  Additional Requirements
                </label>

                <textarea
                  name="requirements"
                  className="form-control"
                  rows="2"
                  placeholder="Describe your requirements"
                  value={formData.requirements}
                  onChange={handleChange}
                />
              </div>

              {message && (
                <div className="alert alert-info py-2">
                  {message}
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary w-100"
                onClick={finishConversation}
                disabled={submitting || listening}
              >
                <i className="bi bi-mic-fill me-2" />
                Review and Confirm by Voice
              </button>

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
  );
}

export default VoiceBooking;
