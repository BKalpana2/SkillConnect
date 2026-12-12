const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')

require('dotenv').config({
  path: path.join(__dirname, '.env')
})

const app = express()

app.use(cors())
app.use(express.json())

app.post('/api/telugu-tts', async (req, res) => {
  try {
    const { text } = req.body
    console.log('Backend received text:', JSON.stringify(text))
console.log('Backend received text length:', text?.length)

    if (!process.env.SONEX_API_KEY) {
      return res.status(500).json({
        message: 'Sonex API key is missing'
      })
    }

    if (!text) {
      return res.status(400).json({
        message: 'Text is required'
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
  text,
  voice_id: process.env.SONEX_VOICE_ID,
  speed: 0.75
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
      return res.status(502).json({
        message: 'Selected voice ID was not recognized'
      })
    }

    // Convert Sonex response into audio buffer
    const audioBuffer = Buffer.from(
      await response.arrayBuffer()
    )

    // Save audio file for testing
    fs.writeFileSync(
      path.join(__dirname, 'sonex-test.wav'),
      audioBuffer
    )

    console.log('Sonex audio size:', audioBuffer.length, 'bytes')
    console.log(
      'Sonex content type:',
      response.headers.get('Content-Type')
    )

    // Check WAV audio duration
    const byteRate = audioBuffer.readUInt32LE(28)

    console.log(
      'Sonex audio duration:',
      ((audioBuffer.length - 44) / byteRate).toFixed(2),
      'seconds'
    )

    res.set(
      'Content-Type',
      response.headers.get('Content-Type') || 'audio/wav'
    )

    res.send(audioBuffer)

  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Backend error'
    })
  }
})

const PORT = 5000

app.listen(PORT, () => {
  console.log(`SkillConnect backend running on port ${PORT}`)
})