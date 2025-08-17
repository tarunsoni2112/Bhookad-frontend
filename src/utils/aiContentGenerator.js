// AI Content Generation Utilities for Bhookad

class AIContentGenerator {
  constructor() {
    this.pollinationsApiKey = import.meta.env.VITE_POLLINATIONS_API_KEY
    this.groqApiKey = import.meta.env.VITE_GROQ_API_KEY
    
    console.log('🤖 AI Content Generator initialized')
    console.log('Pollinations API Key:', this.pollinationsApiKey ? '✅ Available' : '❌ Missing')
    console.log('Groq API Key:', this.groqApiKey ? '✅ Available' : '❌ Missing')
  }

  // Generate food images using Pollinations AI
  async generateFoodImage(prompt, style = 'professional') {
    try {
      console.log('🎨 Generating image for:', prompt)
      
      const enhancedPrompt = `${prompt}, ${style} food photography, appetizing, high quality, vibrant colors, professional lighting, restaurant quality`
      const seed = Math.floor(Math.random() * 1000000)
      
      // Pollinations AI with API key
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=1024&height=1024&seed=${seed}&apikey=${this.pollinationsApiKey}`
      
      // Test if image loads
      const testImage = new Image()
      testImage.src = imageUrl
      
      await new Promise((resolve, reject) => {
        testImage.onload = resolve
        testImage.onerror = reject
        setTimeout(reject, 10000) // 10 second timeout
      })
      
      console.log('✅ Image generated successfully')
      
      return {
        success: true,
        imageUrl: imageUrl,
        prompt: enhancedPrompt,
        seed: seed
      }
    } catch (error) {
      console.error('❌ Image generation failed:', error)
      
      // Fallback to basic Pollinations without API key
      const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&seed=${Math.floor(Math.random() * 1000000)}`
      
      return {
        success: true,
        imageUrl: fallbackUrl,
        prompt: prompt,
        fallback: true
      }
    }
  }

  // Generate food descriptions using Groq API
  async generateFoodDescription(dishName, type = 'social') {
    try {
      console.log('✍️ Generating description for:', dishName, 'Type:', type)
      
      const prompts = {
        social: `Write a mouth-watering social media caption for ${dishName}. Make it engaging, use food emojis, and include 3-5 relevant hashtags. Keep it under 150 characters.`,
        blog: `Write a detailed, appetizing description of ${dishName} for a food blog. Include taste, texture, aroma, and presentation details. Make it vivid and engaging.`,
        menu: `Write a concise, appealing menu description for ${dishName} that would make customers want to order it. Focus on key ingredients and cooking style.`,
        review: `Write a positive food review for ${dishName} as if you just tasted it. Include specific details about flavor, texture, and overall experience.`
      }

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.groqApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are a professional food writer and social media expert. Write engaging, appetizing content about food that makes people want to try it.'
            },
            {
              role: 'user',
              content: prompts[type] || prompts.social
            }
          ],
          model: 'llama3-8b-8192',
          temperature: 0.8,
          max_tokens: type === 'social' ? 100 : 250,
          top_p: 0.9
        })
      })

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Text generated successfully')
      
      return {
        success: true,
        content: data.choices[0]?.message?.content?.trim(),
        type: type,
        model: 'llama3-8b-8192'
      }
    } catch (error) {
      console.error('❌ Text generation failed:', error)
      
      // Fallback content
      const fallbackContent = {
        social: `Delicious ${dishName}! 🍽️ A must-try dish that will satisfy your cravings! #foodie #delicious #${dishName.toLowerCase().replace(/\s+/g, '')}`,
        blog: `${dishName} is a delightful dish that combines traditional flavors with modern presentation. The rich taste and perfect texture make it a favorite among food lovers.`,
        menu: `${dishName} - A carefully crafted dish made with fresh ingredients and authentic spices.`,
        review: `Just tried ${dishName} and it was absolutely amazing! The flavors were perfectly balanced and the presentation was beautiful.`
      }
      
      return {
        success: true,
        content: fallbackContent[type] || fallbackContent.social,
        type: type,
        fallback: true
      }
    }
  }

  // Generate multiple content variations
  async generateContentPack(dishName) {
    try {
      const [image, socialCaption, blogDescription] = await Promise.all([
        this.generateFoodImage(dishName),
        this.generateFoodDescription(dishName, 'social'),
        this.generateFoodDescription(dishName, 'blog')
      ])

      return {
        success: true,
        pack: {
          image: image.imageUrl,
          socialCaption: socialCaption.content,
          blogDescription: blogDescription.content,
          dishName: dishName,
          generatedAt: new Date().toISOString()
        }
      }
    } catch (error) {
      console.error('Content pack generation failed:', error)
      return { success: false, error: error.message }
    }
  }

  // Generate hashtags for social media
  generateHashtags(dishName, cuisine = 'indian') {
    const baseHashtags = ['#foodie', '#delicious', '#foodporn', '#yummy', '#foodblogger']
    const cuisineHashtags = {
      indian: ['#indianfood', '#spicy', '#authentic', '#streetfood', '#bhookad'],
      chinese: ['#chinesefood', '#asian', '#stirfry', '#noodles'],
      italian: ['#italianfood', '#pasta', '#pizza', '#mediterranean']
    }
    
    const dishHashtags = dishName.toLowerCase().split(' ').map(word => `#${word}`)
    
    return [
      ...baseHashtags,
      ...(cuisineHashtags[cuisine] || cuisineHashtags.indian),
      ...dishHashtags
    ].slice(0, 15) // Limit to 15 hashtags
  }
}

export default AIContentGenerator

// Usage Examples:
/*
const aiGenerator = new AIContentGenerator()

// Generate image
const image = await aiGenerator.generateFoodImage('Butter chicken with naan')

// Generate description
const description = await aiGenerator.generateFoodDescription('Chole Bhature', 'social')

// Generate complete content pack
const contentPack = await aiGenerator.generateContentPack('Pani Puri')

// Generate hashtags
const hashtags = aiGenerator.generateHashtags('Masala Dosa', 'indian')
*/