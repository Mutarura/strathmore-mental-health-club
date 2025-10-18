import Link from 'next/link';

export default function Hero() {
  return (
    <section className="bg-gradient-to-r from-su-blue to-blue-700 text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left md:flex md:items-center md:justify-between">
          <div className="md:w-1/2">
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">
              Strathmore Mental Health Club
            </h1>
            <p className="text-xl mb-8">
              Promoting mental wellness and providing support for the Strathmore University community.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link 
                href="/events" 
                className="bg-su-red hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 text-center"
              >
                See Events
              </Link>
              <Link 
                href="/peer-support" 
                className="bg-white hover:bg-gray-100 text-su-blue font-bold py-3 px-6 rounded-lg transition duration-300 text-center"
              >
                Meet Peer Support
              </Link>
            </div>
          </div>
          <div className="hidden md:block md:w-1/2">
            {/* Placeholder for hero image - replace with actual image */}
            <div className="w-full h-64 bg-white/20 rounded-lg mt-8 md:mt-0"></div>
          </div>
        </div>
      </div>
    </section>
  );
}