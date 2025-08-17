// AI Food Classification using Hugging Face
const HUGGING_FACE_API = 'https://api-inference.huggingface.co/models/nateraw/food'
const HF_TOKEN = 'hf_your_token_here' // Free token from huggingface.co

// Indian food mapping for better classification
const INDIAN_FOOD_MAPPING = {
  'bread': ['Naan', 'Roti', 'Paratha'],
  'rice': ['Biryani', 'Pulao', 'Rice'],
  'curry': ['Dal', 'Curry', 'Sabzi'],
  'snack': ['Samosa', 'Pakora', 'Chaat'],
  'sweet': ['Gulab Jamun', 'Jalebi', 'Laddu'],
  'street_food': ['Pani Puri', 'Bhel Puri', 'Vada Pav'],
  'chinese': ['Momos', 'Noodles', 'Manchurian'],
  'south_indian': ['Dosa', 'Idli', 'Vada'],
  'north_indian': ['Chole Bhature', 'Rajma', 'Butter Chicken']
}

// Popular Indian dishes for fallback
const POPULAR_DISHES = [
  'Biryani', 'Butter Chicken', 'Dosa', 'Samosa', 'Chole Bhature',
  'Momos', 'Pav Bhaji', 'Paneer Tikka', 'Dal Makhani', 'Naan',
  'Gulab Jamun', 'Masala Chai', 'Pani Puri', 'Vada Pav', 'Idli'
]

export const classifyFoodImage = async (imageFile) => {
  try {
    // Convert image to base64
    const base64Image = await fileToBase64(imageFile)
    
    // Try Hugging Face API first
    const hfResult = await classifyWithHuggingFace(base64Image)
    if (hfResult.success) {
      return {
        success: true,
        predictions: hfResult.predictions,
        source: 'huggingface'
      }
    }

    // Fallback to simple image analysis
    const fallbackResult = await fallbackClassification(imageFile)
    return {
      success: true,
      predictions: fallbackResult,
      source: 'fallback'
    }

  } catch (error) {
    console.error('Food classification error:', error)
    return {
      success: false,
      error: error.message,
      predictions: getRandomFoodTags() // Random fallback
    }
  }
}

const classifyWithHuggingFace = async (base64Image) => {
  try {
    const response = await fetch(HUGGING_FACE_API, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: base64Image
      })
    })

    if (!response.ok) {
      throw new Error(`HF API error: ${response.status}`)
    }

    const result = await response.json()
    
    // Process HF results
    const predictions = result
      .filter(item => item.score > 0.1) // Filter low confidence
      .slice(0, 5) // Top 5 predictions
      .map(item => ({
        label: mapToIndianFood(item.label),
        confidence: item.score,
        original: item.label
      }))

    return {
      success: true,
      predictions
    }
  } catch (error) {
    console.error('Hugging Face classification failed:', error)
    return { success: false, error: error.message }
  }
}

const fallbackClassification = async (imageFile) => {
  // Simple fallback based on file name or random selection
  const fileName = imageFile.name.toLowerCase()
  
  // Check filename for food keywords
  const detectedTags = []
  
  Object.entries(INDIAN_FOOD_MAPPING).forEach(([category, foods]) => {
    foods.forEach(food => {
      if (fileName.includes(food.toLowerCase()) || 
          fileName.includes(category)) {
        detectedTags.push({
          label: food,
          confidence: 0.8,
          source: 'filename'
        })
      }
    })
  })

  // If no matches, return popular dishes
  if (detectedTags.length === 0) {
    return getRandomFoodTags()
  }

  return detectedTags.slice(0, 3)
}

const mapToIndianFood = (englishLabel) => {
  // Map English food labels to Indian equivalents
  const label = englishLabel.toLowerCase()
  
  for (const [category, foods] of Object.entries(INDIAN_FOOD_MAPPING)) {
    if (label.includes(category) || foods.some(food => 
      label.includes(food.toLowerCase()))) {
      return foods[Math.floor(Math.random() * foods.length)]
    }
  }
  
  // Return original if no mapping found
  return englishLabel.charAt(0).toUpperCase() + englishLabel.slice(1)
}

const getRandomFoodTags = () => {
  // Return 2-3 random popular dishes as fallback
  const shuffled = POPULAR_DISHES.sort(() => 0.5 - Math.random())
  return shuffled.slice(0, 3).map(dish => ({
    label: dish,
    confidence: 0.6,
    source: 'random'
  }))
}

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = error => reject(error)
  })
}

// Auto-suggest tags based on text content
export const suggestTagsFromText = (content) => {
  const text = content.toLowerCase()
  const suggestions = []
  
  // Check for food keywords in content
  POPULAR_DISHES.forEach(dish => {
    if (text.includes(dish.toLowerCase())) {
      suggestions.push(dish)
    }
  })
  
  // Check for cuisine types
  const cuisineKeywords = {
    'spicy': ['Spicy Food'],
    'sweet': ['Desserts'],
    'street': ['Street Food'],
    'north': ['North Indian'],
    'south': ['South Indian'],
    'chinese': ['Chinese'],
    'italian': ['Italian']
  }
  
  Object.entries(cuisineKeywords).forEach(([keyword, tags]) => {
    if (text.includes(keyword)) {
      suggestions.push(...tags)
    }
  })
  
  return [...new Set(suggestions)].slice(0, 5) // Remove duplicates, max 5
}

// Analyze image colors for food type hints
export const analyzeImageColors = async (imageFile) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      
      // Sample colors from different parts of image
      const colors = []
      for (let i = 0; i < 10; i++) {
        const x = Math.random() * canvas.width
        const y = Math.random() * canvas.height
        const pixel = ctx.getImageData(x, y, 1, 1).data
        colors.push({
          r: pixel[0],
          g: pixel[1],
          b: pixel[2]
        })
      }
      
      // Analyze dominant colors for food hints
      const foodHints = analyzeColorsForFood(colors)
      resolve(foodHints)
    }
    
    img.src = URL.createObjectURL(imageFile)
  })
}

const analyzeColorsForFood = (colors) => {
  const hints = []
  
  colors.forEach(color => {
    const { r, g, b } = color
    
    // Orange/yellow - could be curry, sweets
    if (r > 200 && g > 150 && b < 100) {
      hints.push('Curry', 'Sweets', 'North Indian')
    }
    
    // Brown - could be bread, meat
    if (r > 100 && g > 80 && b > 60 && r < 150) {
      hints.push('Bread', 'Roti', 'Meat')
    }
    
    // Green - could be vegetables, mint
    if (g > r && g > b && g > 100) {
      hints.push('Vegetables', 'Healthy', 'Mint')
    }
    
    // Red - could be spicy food
    if (r > 150 && r > g && r > b) {
      hints.push('Spicy', 'Tomato', 'Red Chili')
    }
  })
  
  return [...new Set(hints)].slice(0, 3)
}
