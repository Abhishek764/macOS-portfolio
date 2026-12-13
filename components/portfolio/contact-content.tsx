import { Github, Linkedin, Mail, Phone } from "lucide-react"

export default function ContactContent() {
  return (
    <div className="p-6 overflow-auto h-full bg-white dark:bg-[#1e1e1e] font-sans text-gray-800 dark:text-gray-200">
      <h2 className="text-xl font-bold mb-3 text-gray-900 dark:text-gray-100">Let&apos;s Connect</h2>
      <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
        Whether you&apos;re looking to collaborate on a project, have an opportunity, or just want to say hello — feel free to reach out!
      </p>
      <div className="space-y-4 text-sm">
        <a href="tel:+917645990776" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center"><Phone size={17} className="text-green-600 dark:text-green-300" aria-hidden="true" /></div>
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">Phone</p>
            <p className="text-blue-500">+91-7645990776</p>
          </div>
        </a>
        <a href="mailto:work.abhishek91@gmail.com" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"><Mail size={17} className="text-blue-600 dark:text-blue-300" aria-hidden="true" /></div>
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">Email</p>
            <p className="text-blue-500">work.abhishek91@gmail.com</p>
          </div>
        </a>
        <a href="https://www.linkedin.com/in/abhiyad-dev/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"><Linkedin size={17} className="text-blue-600 dark:text-blue-300" aria-hidden="true" /></div>
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">LinkedIn</p>
            <p className="text-blue-500">linkedin.com/in/abhiyad-dev</p>
          </div>
        </a>
        <a href="https://github.com/Abhishek764" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center"><Github size={17} className="text-gray-700 dark:text-gray-200" aria-hidden="true" /></div>
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">GitHub</p>
            <p className="text-blue-500">github.com/Abhishek764</p>
          </div>
        </a>
      </div>
    </div>
  )
}
