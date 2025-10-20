# Framora

Framora is an AI-powered 2D animation SaaS product.  
Users can enter a text prompt, and Framora’s LLM will generate a 2D animation dynamically.  
The LLM returns p5.js sketch code, which is rendered on a canvas.  
The canvas is recorded using the MediaRecorder API, allowing users to export the animation as a .webm file.  
Users can adjust the animation duration and FPS as needed.

---

## Features

- AI-generated 2D animations from text prompts  
- Uses LLM to produce p5.js sketch code  
- Canvas recording and export in .webm format  
- Adjustable duration and FPS  
- Authentication via Clerk  
- Payments handled through Razorpay  
- Database management with Prisma and PostgreSQL  
- Built using Next.js  
- Bun for package management and development

---

## Project Structure

```

framora/
├── app/
│   ├── api/
│   │   ├── ai/
│   │   ├── cron/
│   │   ├── payment/
│   │   ├── webhook/
│   ├── helper/
│   ├── playground/
│   ├── upgrade/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│
├── lib/
│   ├── checkSubscription.ts
│   ├── credits.ts
│   ├── plans.ts
│   ├── prisma.ts
│   ├── prompt.ts
│   ├── sync-user.ts
│   ├── types.ts
│   └── utils.ts
│
├── prisma/
│
├── public/
│
├── .env.example
└── .env

````

---

## Getting Started Locally

Follow these steps to set up Framora locally:

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/framora.git
cd framora
````

### 2. Install dependencies

```bash
bun install
```

### 3. Set up environment variables

Copy the example environment file and fill in your details:

```bash
cp .env.example .env
```

Make sure to update the keys in `.env`

### 4. Set up the database with Prisma

```bash
bunx prisma migrate dev
bunx prisma generate
```

### 5. Start the development server

```bash
bun dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

---

## Tech Stack

| Layer            | Technology               |
| ---------------- | ------------------------ |
| Frontend         | Next.js, Tailwind CSS, shadCn    |
| Authentication   | Clerk                    |
| ORM              | Prisma                   |
| Database         | PostgreSQL               |
| Payments         | Razorpay                 |
| AI / LLM         | Github Models API |
| Animation Engine | p5.js                    |
| Runtime          | Bun                      |

---

## How It Works

1. User enters a prompt (for example: “a bouncing ball across the screen”).
2. The LLM generates corresponding p5.js sketch code.
3. Framora runs the sketch inside a canvas element.
4. The animation is recorded with the MediaRecorder API.
5. User can export the animation as a .webm file.
6. Users can upgrade to higher plans for better model access and increased request limits.

---


## Support

For issues, suggestions, or feature requests, please open an issue or create a pull request on the GitHub repository.<br>
Contributions are welcome and encouraged.

---

## License

MIT License © 2025 Framora
