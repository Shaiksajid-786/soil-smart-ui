# Smart Grow Hub

Create a complete professional frontend codebase for a Final Year Engineering Project named "AI-Based Smart Irrigation Recommendation System".

IMPORTANT REQUIREMENTS:

- Generate ONLY the frontend.

- Do NOT generate any backend code.

- Do NOT use Firebase, Supabase, Node.js, Express.js, MongoDB, or any backend framework.

- The frontend must be ready to connect with a Python Flask backend through REST APIs.

- The output must be complete source code that can be opened directly in Visual Studio Code.

Technology Requirements:

- HTML5

- CSS3

- Bootstrap 5

- JavaScript (Vanilla JavaScript only)

- Chart.js for dashboards

- Font Awesome icons

- Google Fonts (Poppins)

Theme:

- Modern Agriculture

- Green, White, Blue color palette

- Professional UI

- Fully Responsive

- Smooth animations

- Clean spacing

- Attractive cards

Pages Required:

1. Home Page

- Navigation Bar

- Hero Section

- About Project

- Key Features

- Benefits

- Call to Action

- Footer

2. Login Page

- Email

- Password

- Remember Me

- Forgot Password

- Login Button

3. Registration Page

- Name

- Email

- Phone Number

- Password

- Confirm Password

- Register Button

4. Dashboard

Display cards for:

- Total Predictions

- Water Saved

- Crops Monitored

- Today's Recommendation

Charts:

- Monthly Water Usage

- Crop-wise Predictions

- Weekly Irrigation

- Prediction Accuracy

5. Prediction Page

Create a professional prediction form with these fields:

- Crop Name

- Soil Moisture

- Temperature

- Humidity

- Rainfall

- Soil Type

- Predict Button

Leave prediction values empty because they will come from Flask APIs.

6. Prediction Result Page

Display:

- Recommendation

- Water Required

- Confidence Percentage

- Suitable Irrigation Time

- Prediction Status Card

7. Prediction History Page

Responsive table with:

- Date

- Crop

- Soil Moisture

- Prediction

- Water Required

- Download Button

8. Admin Dashboard

- Total Users

- Total Predictions

- Dataset Status

- Model Status

- User Management Table

9. Contact Page

- Contact Form

- Google Map Placeholder

- Footer

General Requirements:

- Create reusable CSS.

- Organize folders professionally.

- Separate CSS and JavaScript files.

- Add comments in the code.

- No placeholder backend logic.

- Use sample images only.

- Prepare every form so it can later send requests to Flask APIs.

Folder Structure:

project/

│

├── index.html

├── login.html

├── register.html

├── dashboard.html

├── prediction.html

├── history.html

├── admin.html

├── contact.html

│

├── css/

│      style.css

│      dashboard.css

│

├── js/

│      main.js

│      dashboard.js

│

├── images/

│

└── assets/

The generated project should run directly by opening the HTML files in Visual Studio Code Live Server and should be easy to integrate with Flask later.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/06994d87-de4c-487d-a395-806d9d87366e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
