
const express = require('express')
const cors = require('cors')
const path = require('path')

require('dotenv').config({
  path: path.join(__dirname, '.env')
})

const app = express()

app.use(cors())
app.use(express.json())

// Check API configuration
function checkApiKey(res) {
  if (!process.env.SONEX_API_KEY) {
    res.status(500).json({
      message: 'Sonex API key is missing'
    })
    return false
  }

  return true
}

// Get available Telugu voices
app.get('/api/telugu-voices', async (req, res) => {
  try {
    if (!checkApiKey(res)) return

    const response = await fetch(
      'https://api.sonexlabs.com/v1/voices',
      {
        headers: {
          Authorization: `Bearer ${process.env.SONEX_API_KEY}`
        }
      }
    )

    if (!response.ok) {
      return res.status(response.status).json({
        message: 'Unable to fetch voices'
      })
    }

    const voices = await response.json()

    const teluguVoices = voices
      .filter(voice => {
        const languages = [
          ...(voice.languages || []),
          voice.language || ''
        ]

        return languages.some(language =>
          language.toLowerCase().includes('telugu')
        )
      })
      .map(voice => ({
        id: voice.id,
        name: voice.name,
        gender: voice.gender,
        tags: voice.tags,
        preview_url: voice.preview_url
      }))

    res.json(teluguVoices)

  } catch (error) {
    console.error('Voice list error:', error)

    res.status(500).json({
      message: 'Backend error while fetching voices'
    })
  }
})

// Telugu Text-to-Speech
app.post('/api/telugu-tts', async (req, res) => {
  try {
    const { text } = req.body

    if (!checkApiKey(res)) return

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        message: 'Valid text is required'
      })
    }

    const response = await fetch(
      'https://api.sonexlabs.com/v1/speech',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.SONEX_API_KEY}`
        },
        body: JSON.stringify({
          text: text.trim(),
          voice_id: process.env.SONEX_VOICE_ID,
          speed: 1.0,
          output_format: 'wav',
          sample_rate: 24000
        })
      }
    )

    if (!response.ok) {
      const error = await response.text()
      console.error('Sonex API error:', error)

      return res.status(response.status).json({
        message: 'Telugu speech generation failed'
      })
    }

    if (response.headers.get('X-Voice-Fallback') === 'true') {
      console.error(
        'Sonex voice fallback:',
        response.headers.get('X-Voice-Fallback-Reason')
      )

      return res.status(502).json({
        message: 'Configured Telugu voice was not recognized'
      })
    }

    const audioBuffer = Buffer.from(
      await response.arrayBuffer()
    )

    console.log('Sonex audio size:', audioBuffer.length, 'bytes')
    console.log(
      'Sonex content type:',
      response.headers.get('Content-Type')
    )

    res.set(
      'Content-Type',
      response.headers.get('Content-Type') || 'audio/wav'
    )

    res.send(audioBuffer)

  } catch (error) {
    console.error('TTS error:', error)

    res.status(500).json({
      message: 'Backend error'
    })
  }
})

const PORT = 5000

app.listen(PORT, () => {
  console.log(`SkillConnect backend running on port ${PORT}`)
})
