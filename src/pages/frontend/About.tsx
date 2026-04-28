export default function About() {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-800">
        
        {/* NAVBAR */}
        <header className="w-full border-b bg-white">
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
            <h1 className="text-xl font-semibold">MyApp</h1>
            <nav className="space-x-6 text-sm">
              <a href="/" className="hover:text-blue-600">Home</a>
              <a href="/about" className="hover:text-blue-600">About</a>
              <a href="/admin" className="hover:text-blue-600">Admin</a>
            </nav>
          </div>
        </header>
  
        {/* HERO */}
        <section className="max-w-6xl mx-auto px-6 py-20 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Build AI Chatbots Easily
          </h2>
          <p className="text-gray-600 mb-6">
            Create, manage, and deploy intelligent chatbots with a clean interface.
          </p>
  
          <div className="flex justify-center gap-4">
            <a
              href="/admin"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
            >
              Go to Dashboard
            </a>
            <a
              href="/about"
              className="px-6 py-3 border rounded-lg hover:bg-gray-100"
            >
              Learn More
            </a>
          </div>
        </section>
  
        {/* FEATURES */}
        <section className="bg-white py-16 border-t">
          <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-8">
            
            <div className="p-6 border rounded-xl hover:shadow">
              <h3 className="font-semibold text-lg mb-2">Fast Setup</h3>
              <p className="text-sm text-gray-600">
                Get your chatbot running in minutes with minimal configuration.
              </p>
            </div>
  
            <div className="p-6 border rounded-xl hover:shadow">
              <h3 className="font-semibold text-lg mb-2">Flexible Models</h3>
              <p className="text-sm text-gray-600">
                Choose from multiple AI models and customize behavior.
              </p>
            </div>
  
            <div className="p-6 border rounded-xl hover:shadow">
              <h3 className="font-semibold text-lg mb-2">Analytics</h3>
              <p className="text-sm text-gray-600">
                Track usage, performance, and user interactions.
              </p>
            </div>
  
          </div>
        </section>
  
        {/* FOOTER */}
        <footer className="text-center text-sm text-gray-500 py-6 border-t">
          © {new Date().getFullYear()} MyApp. All rights reserved.
        </footer>
  
      </div>
    );
  }