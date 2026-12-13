"use client"

import { useState } from "react"

export default function ResumeContent({ onNotify }: { onNotify: (message: string) => void }) {
  const [activeTab, setActiveTab] = useState<"fullstack" | "devops">("fullstack")
  return (
    <div className="p-6 overflow-auto h-full bg-white dark:bg-[#1e1e1e] font-sans text-sm text-gray-800 dark:text-gray-200">
      <div className="flex justify-between items-start mb-4 border-b pb-3 border-gray-200 dark:border-gray-700">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Abhishek Kumar</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            <a href="mailto:work.abhishek91@gmail.com" className="text-blue-500 hover:underline">work.abhishek91@gmail.com</a>
            {" • "}
            <a href="tel:+917645990776" className="text-blue-500 hover:underline">+91-7645990776</a>
          </p>
        </div>
        <div className="text-right space-y-1">
          <a href="https://www.linkedin.com/in/abhiyad-dev/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline block text-sm">LinkedIn</a>
          <a href="https://github.com/Abhishek764" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline block text-sm">GitHub</a>
        </div>
      </div>

      {/* Resume Tab Selector */}
      <div className="flex gap-1 mb-5 p-0.5 bg-gray-100 dark:bg-gray-800 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("fullstack")}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-[background-color,color,box-shadow] ${activeTab === "fullstack"
            ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
        >
          Full-Stack Resume
        </button>
        <button
          onClick={() => setActiveTab("devops")}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-[background-color,color,box-shadow] ${activeTab === "devops"
            ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
        >
          DevOps Resume
        </button>
      </div>

      {activeTab === "fullstack" ? (
        <>
          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Skills</h2>
            <p className="text-sm leading-relaxed">
              <strong>Languages:</strong> C++, JavaScript, Python, Java, Bash<br />
              <strong>Frameworks:</strong> Next.js, React, Node.js, FastAPI, ExpressJS, Tailwind, LangChain<br />
              <strong>Cloud:</strong> AWS (EKS, EC2, S3, Lambda, IAM, KMS, VPC)<br />
              <strong>DevOps:</strong> Docker, Kubernetes, Helm, ArgoCD, Jenkins, GitHub Actions, Terraform<br />
              <strong>Other:</strong> Git, MongoDB, PostgreSQL, HuggingFace, Pinecone, OpenAI
            </p>
          </section>

          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Projects</h2>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><strong>AI Music Generation SaaS</strong> – Next.js 15 platform orchestrating 3 generative AI models on a Modal serverless GPU pipeline; 40% lower wait time under peak load.</li>
              <li><strong>AskMedi (RAG Medical Agent)</strong> – LangChain + OpenAI + Pinecone agent for source-grounded medicine recommendations; 35% higher accuracy than keyword baseline.</li>
              <li><strong>Blogging Website</strong> – Full-stack blog with JWT auth, rich text editor, comments/likes; validated across 50 test users with Jest integration tests.</li>
            </ul>
          </section>

          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Open Source</h2>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><strong>Open Library (Internet Archive)</strong> – 2 merged PRs: fixed a cross-thread race condition in FastAPI partials and modernized core library modules.</li>
            </ul>
          </section>

          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Certifications</h2>
            <ul className="list-disc pl-5 text-sm space-y-0.5">
              <li>Cloud Computing (NPTEL, Sept–Nov 2024)</li>
              <li>Full Stack MERN (CipherSchools, June–July 2024)</li>
              <li>DSA Course by Abdul Bari (Udemy, Feb–May 2024)</li>
            </ul>
          </section>

          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Education</h2>
            <p className="text-sm"><strong>Lovely Professional University</strong> – B.Tech CSE (2020–2025), CGPA: 7.1</p>
            <p className="text-sm mt-1"><strong>R.K. Dwarika College</strong>, Patna – Intermediate, 69%</p>
            <p className="text-sm mt-0.5"><strong>Park Mount High School</strong>, Patna – Matriculation, 81%</p>
          </section>

          <button
            onClick={() => {
              const link = document.createElement("a")
              link.href = "/resume/ABHISHEK_13_AUG_2026.pdf"
              link.download = "Abhishek-Kumar-FullStack-Resume.pdf"
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)
              onNotify("Full-Stack resume download started")
            }}
            className="mt-2 inline-flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-xs font-medium transition-colors"
          >
            ↓ Download Full-Stack Resume (PDF)
          </button>
        </>
      ) : (
        <>
          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">DevOps Skills</h2>
            <p className="text-sm leading-relaxed">
              <strong>CI/CD:</strong> Jenkins, GitHub Actions, GitOps (ArgoCD)<br />
              <strong>Containerization:</strong> Docker, Kubernetes (EKS), Helm<br />
              <strong>IaC:</strong> Terraform, eksctl, CloudFormation<br />
              <strong>Cloud:</strong> AWS (EKS, EC2, S3, Lambda, ECR, IAM, KMS, VPC, CloudWatch)<br />
              <strong>Security:</strong> SonarQube, Trivy, IAM least-privilege, KMS encryption<br />
              <strong>Monitoring:</strong> Prometheus, Grafana<br />
              <strong>Scripting:</strong> Bash, Python
            </p>
          </section>

          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">DevOps Projects</h2>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><strong>Retail Microservices Platform</strong> – Production-pattern AWS EKS platform built with Terraform (VPC across 3 AZs, EKS Auto Mode, KMS) and GitOps bootstrap via ArgoCD; one terraform apply stands up a self-syncing deployment of 5 microservices behind NGINX ingress.</li>
              <li><strong>Starbucks DevSecOps Pipeline</strong> – Jenkins pipeline gating deploys on SonarQube static analysis and Trivy vulnerability scans before promotion to AWS EKS, with Prometheus/Grafana observability and automated security email reports.</li>
              <li><strong>AI Music Generation SaaS (Infra)</strong> – AWS deployment of a 3-model generative pipeline using Modal serverless GPUs, Inngest async job queues, and credit-based billing.</li>
            </ul>
          </section>

          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Certifications</h2>
            <ul className="list-disc pl-5 text-sm space-y-0.5">
              <li>Cloud Computing (NPTEL, Sept–Nov 2024)</li>
              <li>Full Stack MERN (CipherSchools, June–July 2024)</li>
              <li>DSA Course by Abdul Bari (Udemy, Feb–May 2024)</li>
            </ul>
          </section>

          <section className="mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">Education</h2>
            <p className="text-sm"><strong>Lovely Professional University</strong> – B.Tech CSE (2020–2025), CGPA: 7.1</p>
          </section>

          <button
            onClick={() => {
              const link = document.createElement("a")
              link.href = "/resume/abhishek_devops_sept_18.pdf"
              link.download = "Abhishek-Kumar-DevOps-Resume.pdf"
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)
              onNotify("DevOps resume download started")
            }}
            className="mt-2 inline-flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-xs font-medium transition-colors"
          >
            ↓ Download DevOps Resume (PDF)
          </button>
        </>
      )}
    </div>
  )
}
