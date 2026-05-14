# SQLcraft
this is a full-stack web application that lets you define your database table structure through a simple UI and instantly generates valid SQL statements using Google's Gemini AI.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular |
| Backend | Spring Boot (Java) |
| AI | Google Gemini API |
| Database | MySQL |

---

## How It Works

1. **User fills the form** — enters Gemini API key, SQL dialect, action, table name, and column definitions in `GeneratorComponent`.

2. **Prompt is built** — `buildPrompt()` assembles the form data into a plain English instruction describing the desired SQL.

3. **Gemini API is called** — `GeminiService` POSTs the prompt directly from the browser to the Gemini endpoint using the user's API key. The key is never stored on the backend.

4. **Response is parsed** — the returned SQL is extracted from `response.candidates[0].content.parts[0].text` and stripped of any markdown formatting.

5. **SQL is displayed** — the clean SQL string is bound to the Output section via Angular's data binding.

6. **Optionally saved** — the user can save the result; the frontend calls the Spring Boot backend (`localhost:8080`), which validates the JWT token and persists the SQL to MySQL.

---

## Project Structure

```
queryforge/
├── frontend/                  # Angular app
│   └── src/app/
│       ├── generator/         # Main SQL generation form + logic
│       ├── services/
│       │   └── gemini.service.ts   # Gemini API integration
│       └── navbar/            # Navigation + My Tables dropdown
│
└── backend/                   # Spring Boot app
    └── src/main/java/
        ├── controller/        # REST API endpoints
        ├── service/           # Business logic
        └── repository/        # Database access (JPA)
```

---


## Environment Notes

- The Gemini API key is entered by the user at runtime — no `.env` file needed for AI functionality.
- The free tier of the Gemini API allows **15 requests per minute**. If you hit a `429 Too Many Requests` error, wait a minute and try again.
- Recommended model: `gemini-2.5-flash`

---

## Snapshots of the application
<img width="303" height="347" alt="Screenshot 2026-05-14 115353" src="https://github.com/user-attachments/assets/5222896c-0f9f-4014-a060-41f41f7fb995" />
<img width="551" height="471" alt="Screenshot 2026-05-14 115457" src="https://github.com/user-attachments/assets/7cd974be-7e4c-4b46-b8aa-14cb165284fe" />
<img width="504" height="343" alt="Screenshot 2026-05-14 115637" src="https://github.com/user-attachments/assets/cc6a5c95-9600-43e2-a447-d4e69df36078" />
<img width="506" height="245" alt="Screenshot 2026-05-14 115700" src="https://github.com/user-attachments/assets/de0e2038-ccd4-40cb-a3a5-c4b4f1f41d73" />
<img width="514" height="257" alt="Screenshot 2026-05-14 115722" src="https://github.com/user-attachments/assets/1e162a49-a4c8-48d6-9189-725ec32e1d1b" />
<img width="557" height="261" alt="Screenshot 2026-05-14 115836" src="https://github.com/user-attachments/assets/249ab717-f125-41d6-a2d5-5d6423e7ec43" />








