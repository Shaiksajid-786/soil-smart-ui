# AI-Based Smart Irrigation Recommendation System — Frontend

Pure frontend (HTML5, CSS3, Bootstrap 5, vanilla JavaScript, Chart.js, Font Awesome,
Google Fonts Poppins). **No backend code.** Ready to connect to a Python Flask REST API.

## Run it
Open this folder in VS Code and start **Live Server** on `index.html`.

## Structure
```
app/
├── index.html      Home (nav, hero, about, features, benefits, CTA, footer)
├── login.html      Login (email, password, remember me, forgot password)
├── register.html   Registration (name, email, phone, password, confirm)
├── dashboard.html  Stat cards + 4 Chart.js charts
├── prediction.html Prediction form (6 inputs)
├── result.html     Recommendation, water required, confidence, timing, status
├── history.html    Responsive history table + download
├── admin.html      Admin stats + user management table
├── contact.html    Contact form + map placeholder
├── css/  style.css, dashboard.css
├── js/   main.js, dashboard.js
├── images/  sample SVG images
└── assets/
```

## Connect your Flask backend
Edit `js/main.js` → `API_CONFIG.BASE_URL` (default `http://127.0.0.1:5000/api`).

Expected endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/login` | `{email,password,remember}` → `{token,user}` |
| POST | `/auth/register` | `{name,email,phone,password}` |
| POST | `/auth/logout` | end session |
| GET | `/dashboard/stats` | `{total_predictions, water_saved, crops_monitored, today_recommendation}` |
| GET | `/dashboard/charts` | `{monthly_water_usage:{labels,used,saved}, crop_predictions:{labels,values}, weekly_irrigation:{labels,values}, prediction_accuracy:{labels,values}}` |
| POST | `/predict` | `{crop_name,soil_moisture,temperature,humidity,rainfall,soil_type}` → `{recommendation,water_required,confidence,irrigation_time,status,note}` |
| GET | `/predict/result` | latest result |
| GET | `/history` | `{records:[{id,date,crop,soil_moisture,prediction,water_required}]}` |
| GET | `/history/download/<id>` | CSV/PDF report |
| GET | `/admin/stats` | `{total_users,total_predictions,dataset_status,dataset_rows,model_status,model_accuracy,last_trained}` |
| GET/DELETE | `/admin/users` | `{users:[{id,name,email,phone,predictions,status}]}` |

Enable CORS in Flask (`flask-cors`) so the pages can call the API from Live Server.
All prediction values are intentionally left empty in the HTML — they are filled from the API.
