export interface Project {
  slug: string
  title: string
  summary: string
  stack: string[]
  impact: string
  liveUrl?: string
  githubUrl?: string
  featured?: boolean
  /** Two colors for the generated card cover. */
  cover: [string, string]
}

export const profile = {
  name: "Abhishek Kumar",
  shortName: "Abhishek",
  role: "Full-Stack & DevOps Engineer",
  avatar: "/photos/abhishek.jpg",
  email: "work.abhishek91@gmail.com",
  siteUrl: "https://abhiyad.vercel.app",
  githubUser: "Abhishek764",
  location: { label: "Patna, India", timeZone: "Asia/Kolkata", lat: 25.5941, lon: 85.1376 },
  socials: {
    github: "https://github.com/Abhishek764",
    linkedin: "https://www.linkedin.com/in/abhiyad-dev/",
    leetcode: "https://leetcode.com/u/user2044wT/",
  },
} as const

export const projects: Project[] = [
  { slug: "macos-portfolio", title: "macOS Portfolio", summary: "A tactile macOS desktop simulator that turns a developer portfolio into an interactive product experience.", stack: ["Next.js", "React", "TypeScript", "Tailwind"], impact: "Premium interactive portfolio with draggable windows, Dock physics, and app-like navigation.", liveUrl: "https://abhiyad.vercel.app/", githubUrl: "https://github.com/Abhishek764/macOS-portfolio", featured: true, cover: ["#f3b4c9", "#5e5aa8"] },
  { slug: "ai-music-saas", title: "AI Music Generation SaaS", summary: "Cloud-native SaaS generating original music from text prompts by orchestrating three generative AI models.", stack: ["Next.js", "FastAPI", "AWS", "Modal", "BetterAuth"], impact: "Cut wait time by 40% under peak load with a serverless GPU pipeline and async jobs.", liveUrl: "https://ai-music-generation-saas-pi.vercel.app", githubUrl: "https://github.com/Abhishek764/ACE-step-music-gen", featured: true, cover: ["#1f1147", "#e0479e"] },
  { slug: "askmedi", title: "AskMedi: RAG Medical Agent", summary: "Source-grounded medical recommendation agent built over a structured corpus with retrieval and reasoning.", stack: ["Python", "LangChain", "OpenAI", "Pinecone", "Flask"], impact: "35% higher accuracy than a keyword-search baseline with sub-2-second latency.", liveUrl: "https://askmedi-ten.vercel.app", githubUrl: "https://github.com/Abhishek764/AskMedi-Medical-Chatbot", featured: true, cover: ["#0b3d3a", "#3fd1a8"] },
  { slug: "retail-microservices", title: "Retail Microservices Platform", summary: "Production-pattern AWS EKS platform provisioned end-to-end with Terraform and GitOps bootstrapping.", stack: ["Terraform", "AWS EKS", "Kubernetes", "Helm", "ArgoCD"], impact: "One Terraform apply creates a self-syncing, self-healing deployment of five microservices.", githubUrl: "https://github.com/Abhishek764/Retail-Microservices-Platform", featured: true, cover: ["#0f2340", "#ff9900"] },
  { slug: "starbucks-devsecops", title: "Starbucks DevSecOps Pipeline", summary: "Security-gated Jenkins delivery pipeline with static analysis, vulnerability scanning, and observability.", stack: ["Jenkins", "Docker", "EKS", "SonarQube", "Trivy"], impact: "Every deployment is gated before promotion and instrumented with Prometheus/Grafana.", githubUrl: "https://github.com/Abhishek764/starbucks-website-deployment", cover: ["#0d3b2e", "#d4e9e2"] },
  { slug: "blogging-website", title: "Blogging Website", summary: "Full-stack blogging platform with authentication, rich text editing, comments, likes, and integration coverage.", stack: ["Node.js", "Express", "React", "MongoDB", "JWT"], impact: "Validated end-to-end across 50 onboarded test users with Jest integration tests.", liveUrl: "https://blogging-website-frontend-git-main-abhishek764s-projects.vercel.app/", githubUrl: "https://github.com/Abhishek764/blogging-website-backend", cover: ["#2b2b2b", "#f5f5f5"] },
]

export const techStack = [
  "C++", "JavaScript", "TypeScript", "Python", "Java", "Bash",
  "Next.js", "React", "Node.js", "Express", "FastAPI", "Tailwind CSS", "LangChain",
  "MongoDB", "PostgreSQL", "Pinecone",
  "AWS", "Docker", "Kubernetes", "Helm", "ArgoCD", "Terraform", "Jenkins", "GitHub Actions",
  "Prometheus", "Grafana", "Git",
] as const
