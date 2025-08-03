import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/eplq/Navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { Shield, Search, Lock, Cpu } from 'lucide-react';

export default function Home() {
  const { userData } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center">
            <div className="lg:w-1/2 lg:pr-10">
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                  Privacy-Preserving
                </span>{' '}
                Location-Based Queries
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                EPLQ offers secure and efficient location-based services without compromising your privacy. Search for Points of Interest (POIs) while keeping your location data encrypted.
              </p>
              
              <div className="flex flex-wrap gap-4">
                {userData ? (
                  <Button asChild size="lg">
                    <Link to="/search">Search POIs</Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg">
                      <Link to="/register">Get Started</Link>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                      <Link to="/login">Sign In</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
            
            <div className="lg:w-1/2 mt-10 lg:mt-0">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 rounded-full opacity-10 blur-3xl transform scale-150"></div>
                <div className="relative bg-white p-6 rounded-xl shadow-xl">
                  <Lock className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-center text-xl font-bold mb-2">End-to-End Encryption</h3>
                  <p className="text-center text-gray-600">
                    Your location data is encrypted before leaving your device
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg">
              <Shield className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Privacy Protection</h3>
              <p className="text-gray-600">
                Advanced encryption ensures your location data remains private, even during queries.
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg">
              <Search className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Efficient Searches</h3>
              <p className="text-gray-600">
                Find points of interest quickly with our optimized privacy-preserving search index.
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg">
              <Cpu className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Advanced Algorithms</h3>
              <p className="text-gray-600">
                Uses predicate-only encryption for inner product range to securely determine proximity.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
          <p className="text-center text-gray-600 mb-12 max-w-3xl mx-auto">
            EPLQ uses advanced cryptographic techniques to perform spatial range queries on encrypted data.
          </p>
          
          <div className="max-w-4xl mx-auto">
            <ol className="relative border-l border-gray-300">
              <li className="mb-10 ml-6">
                <div className="absolute w-8 h-8 bg-blue-100 rounded-full -left-4 border border-white flex items-center justify-center">
                  <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                </div>
                <h3 className="font-semibold text-lg mb-1">Data Encryption</h3>
                <p className="text-gray-600">
                  Location data is encrypted using our predicate-only encryption system before being stored.
                </p>
              </li>
              
              <li className="mb-10 ml-6">
                <div className="absolute w-8 h-8 bg-blue-100 rounded-full -left-4 border border-white flex items-center justify-center">
                  <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                </div>
                <h3 className="font-semibold text-lg mb-1">Efficient Indexing</h3>
                <p className="text-gray-600">
                  Our privacy-preserving tree index structure organizes encrypted data for fast retrieval.
                </p>
              </li>
              
              <li className="mb-10 ml-6">
                <div className="absolute w-8 h-8 bg-blue-100 rounded-full -left-4 border border-white flex items-center justify-center">
                  <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                </div>
                <h3 className="font-semibold text-lg mb-1">Secure Querying</h3>
                <p className="text-gray-600">
                  When searching, a special token is generated that can check location proximity without revealing your actual location.
                </p>
              </li>
              
              <li className="ml-6">
                <div className="absolute w-8 h-8 bg-blue-100 rounded-full -left-4 border border-white flex items-center justify-center">
                  <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                </div>
                <h3 className="font-semibold text-lg mb-1">Result Decryption</h3>
                <p className="text-gray-600">
                  Only matching results are decrypted on your device, maintaining privacy throughout the process.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center">
                <Lock className="h-6 w-6 mr-2" />
                <span className="font-bold text-xl">EPLQ System</span>
              </div>
              <p className="text-gray-400 text-sm mt-1">
                Privacy-Preserving Location-Based Queries
              </p>
            </div>
            
            <div className="text-center md:text-right">
              <p className="text-gray-400 text-sm">
                © {new Date().getFullYear()} EPLQ System. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}