import { Link } from 'react-router-dom';
import { Sprout, Store, ArrowRight, TrendingUp, Handshake, HeartHandshake, MapPin, User } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="flex flex-col min-h-screen">

            {/* Hero Section */}
            <section className="relative bg-gradient-to-b from-green-50 to-white py-20 lg:py-32 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight mb-8">
                            The Digital <span className="text-primary">Farmers Market</span>
                        </h1>
                        <p className="text-xl text-gray-600 mb-10">
                            Connect directly with local farmers. Browse digital stalls, negotiate fair prices, and buy fresh produce straight from the source. No middlemen, just fresh food and fair trade.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                to="/marketplace"
                                className="inline-flex items-center justify-center px-8 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-green-700 transition shadow-lg shadow-green-200"
                            >
                                Explore Marketplace <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                            <Link
                                to="/auth"
                                className="inline-flex items-center justify-center px-8 py-3 text-base font-medium rounded-lg text-primary bg-green-50 border border-green-200 hover:bg-green-100 transition"
                            >
                                Open a Shop
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* How it Works */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900">How Digital Santhe Works</h2>
                        <p className="mt-4 text-gray-600 max-w-2xl mx-auto">Experiencing a real market, digitally.</p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { icon: Store, title: 'Farmers Create Shops', desc: 'Farmers list their fresh produce and set up digital stalls.' },
                            { icon: MapPin, title: 'Buyers Browse Locally', desc: 'Find markets near your location using pincode filtering.' },
                            { icon: Handshake, title: 'Negotiate Prices', desc: 'Chat and counter-offer prices, just like a real market.' },
                            { icon: Sprout, title: 'Direct Purchase', desc: 'Buy directly, ensuring maximum fresh quality and farmer profit.' },
                        ].map((step, i) => (
                            <div key={i} className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-green-50 hover:-translate-y-1 transition duration-300">
                                <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary mb-6">
                                    <step.icon className="h-8 w-8" />
                                </div>
                                <h3 className="text-xl font-bold mb-3 text-gray-900">{step.title}</h3>
                                <p className="text-gray-600">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="py-20 bg-gray-50 border-y border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-16">

                        <div className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                            <div className="h-12 w-12 rounded-xl bg-accent/20 text-yellow-700 flex items-center justify-center mb-6">
                                <Store className="h-6 w-6" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">For Farmers</h3>
                            <ul className="space-y-4">
                                {[
                                    { icon: TrendingUp, text: 'Direct Selling: No middlemen eating margins' },
                                    { icon: HeartHandshake, text: 'Better Profit: Keep 100% of the negotiated price' },
                                    { icon: MapPin, text: 'Wider Reach: Sell to the entire city from your farm' },
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start">
                                        <item.icon className="h-6 w-6 text-accent flex-shrink-0 mt-0.5" />
                                        <span className="ml-3 text-gray-600">{item.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                            <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                                <User className="h-6 w-6" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">For Buyers</h3>
                            <ul className="space-y-4">
                                {[
                                    { icon: Sprout, text: 'Fresh Produce: Straight from farm to kitchen' },
                                    { icon: Handle, text: 'Direct Connection: Know exactly who grew your food' },
                                    { icon: TrendingUp, text: 'Fair Pricing: Negotiate directly with the grower' },
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start">
                                        <item.icon className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                                        <span className="ml-3 text-gray-600">{item.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 bg-white">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 border border-gray-100 rounded-3xl p-10 shadow-sm">
                    <h2 className="text-3xl font-bold text-center mb-10 text-gray-900">Frequently Asked Questions</h2>
                    <div className="space-y-8">
                        <div>
                            <h4 className="text-lg font-bold text-gray-900">Is this a real store?</h4>
                            <p className="mt-2 text-gray-600">No, Digital Santhe is a hyper-local marketplace. Farmers run their own individual digital shops.</p>
                        </div>
                        <div>
                            <h4 className="text-lg font-bold text-gray-900">How does negotiation work?</h4>
                            <p className="mt-2 text-gray-600">You can make a counter-offer on any product. The farmer receives this in real-time and can accept, reject, or counter your offer.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 py-12 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-gray-400">
                    <div className="flex items-center gap-2 mb-4 md:mb-0">
                        <Sprout className="h-6 w-6 text-primary" />
                        <span className="text-xl font-bold text-white">Digital Santhe</span>
                    </div>
                    <p>© {new Date().getFullYear()} Digital Santhe. Built for farmers.</p>
                </div>
            </footer>

        </div>
    );
}

// Temporary icon component since 'Handle' isn't standard in lucide
const Handle = (props) => <User {...props} />;
