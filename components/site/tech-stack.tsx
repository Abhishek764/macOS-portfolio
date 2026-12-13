import type { IconType } from "react-icons"
import {
  SiAmazonwebservices, SiArgo, SiCplusplus, SiDocker, SiExpress, SiFastapi, SiGit, SiGithubactions, SiGnubash,
  SiGrafana, SiHelm, SiJavascript, SiJenkins, SiKubernetes, SiLangchain, SiMongodb, SiNextdotjs, SiNodedotjs,
  SiOpenjdk, SiPostgresql, SiPrometheus, SiPython, SiReact, SiTailwindcss, SiTerraform, SiTypescript,
} from "react-icons/si"
import { techStack } from "@/lib/portfolio"

const ICONS: Partial<Record<(typeof techStack)[number], IconType>> = {
  "C++": SiCplusplus, JavaScript: SiJavascript, TypeScript: SiTypescript, Python: SiPython, Java: SiOpenjdk,
  Bash: SiGnubash, "Next.js": SiNextdotjs, React: SiReact, "Node.js": SiNodedotjs, Express: SiExpress,
  FastAPI: SiFastapi, "Tailwind CSS": SiTailwindcss, LangChain: SiLangchain, MongoDB: SiMongodb,
  PostgreSQL: SiPostgresql, AWS: SiAmazonwebservices, Docker: SiDocker, Kubernetes: SiKubernetes, Helm: SiHelm,
  ArgoCD: SiArgo, Terraform: SiTerraform, Jenkins: SiJenkins, "GitHub Actions": SiGithubactions,
  Prometheus: SiPrometheus, Grafana: SiGrafana, Git: SiGit,
}

export default function TechStack() {
  return (
    <section className="mt-20">
      <h2 className="text-2xl">Tech Stack</h2>
      <p className="mt-1 text-[13px] text-neutral-500">the tools i reach for when building and shipping</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {techStack.map((name) => {
          const Icon = ICONS[name]
          return (
            <li
              key={name}
              className="flex items-center gap-1.5 rounded-md border border-neutral-200 px-3 py-1.5 text-[12px] font-medium transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
            >
              {Icon && <Icon size={13} aria-hidden="true" />}
              {name}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
