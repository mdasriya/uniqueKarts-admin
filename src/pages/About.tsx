import { Link } from 'react-router'

function About() {
  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center">
      <div className="max-w-sm p-6 bg-white rounded-xl shadow-md border border-blue-100">
        <h1 className="text-3xl font-bold text-blue-900 mb-4">About</h1>
        <p className="text-gray-600 mb-6">
          This is the About page built with React Router.
        </p>
        <Link
          to="/"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
        >
          Go to Home
        </Link>
      </div>
    </div>
  )
}

export default About
