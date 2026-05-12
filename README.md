# Smart Recipe Finder & Nutrition Analyzer

A web application built with Vite that helps users find recipes, calculate nutritional values, and intelligently analyze ingredients using AI. 

## 🌟 Features

- **AI-Powered Ingredient Analysis**: Uses Google Gemini AI to normalize ingredients, clean up messy lists, and categorize them (e.g., meat, dairy, grain).
- **Allergen Detection**: Automatically infers common allergens (gluten, peanuts, lactose, shellfish, etc.) directly from a recipe's ingredient list.
- **Nutritional Calculation**: Integrates with the CalorieNinjas API to fetch detailed macro and micronutrient information, with an intelligent AI validation step to correct unrealistic portions.
- **Cost & Servings Estimation**: Estimates the rough supermarket cost of the recipe (in Euros) and calculates appropriate serving sizes.
- **Recipe Videos**: Pulls relevant recipe tutorials using the YouTube Data API.
- **Multi-language Search**: Users can search for ingredients in their native language, and the AI normalizes it into English for accurate database queries.

## 🛠️ Tech Stack

- **Frontend Build Tool**: [Vite](https://vitejs.dev/)
- **Backend / Auth / Database**: [Firebase](https://firebase.google.com/) & [Supabase](https://supabase.com/)
- **AI Integration**: [Google Gemini (2.5-flash-lite)](https://ai.google.dev/)
- **External APIs**: 
  - [YouTube Data API v3](https://developers.google.com/youtube/v3)
  - [CalorieNinjas API](https://calorieninjas.com/api)

## ⚙️ Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd vite-project
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Variables:**
   Create a `.env` file in the root of your project and add your API keys. Make sure you do not commit this file to version control.
   
   ```env
   # Gemini & YouTube APIs
   VITE_GEMINI_API_KEY="your_gemini_api_key"
   VITE_YOUTUBE_API_KEY="your_youtube_api_key"
   
   # CalorieNinjas API
   VITE_CALORIE_NINJA_API_KEY="your_calorie_ninjas_api_key"
   
   # Firebase Configuration
   VITE_FIREBASE_API_KEY="your_firebase_api_key"
   VITE_FIREBASE_AUTH_DOMAIN="your_firebase_auth_domain"
   VITE_FIREBASE_PROJECT_ID="your_firebase_project_id"
   VITE_FIREBASE_STORAGE_BUCKET="your_firebase_storage_bucket"
   VITE_FIREBASE_MESSAGING_SENDER_ID="your_firebase_messaging_sender_id"
   VITE_FIREBASE_APP_ID="your_firebase_app_id"
   VITE_FIREBASE_MEASUREMENT_ID="your_firebase_measurement_id"
   
   # Supabase Configuration
   VITE_SUPABASE_URL="your_supabase_url"
   VITE_SUPABASE_ANON_KEY="your_supabase_anon_key"
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
