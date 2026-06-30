import { Link } from 'react-router-dom';
import {
  ChefHat, ScanLine, Receipt, UtensilsCrossed, Timer, Bookmark,
  ArrowRight, Sparkles, Shield, Zap
} from 'lucide-react';

const features = [
  {
    icon: ScanLine,
    title: 'AI Fridge Scanner',
    description: 'Snap photos of your fridge and our AI instantly identifies all your ingredients',
    color: 'bg-blue-500',
  },
  {
    icon: Receipt,
    title: 'Receipt Scanner',
    description: 'Scan grocery receipts to automatically track purchases and expiry dates',
    color: 'bg-purple-500',
  },
  {
    icon: UtensilsCrossed,
    title: 'Smart Recipes',
    description: 'Get personalized recipe suggestions based on what\'s actually in your kitchen',
    color: 'bg-accent-500',
  },
  {
    icon: Timer,
    title: 'Live Cooking Assistant',
    description: 'Step-by-step cooking guidance with timers and AI progress checking',
    color: 'bg-pink-500',
  },
  {
    icon: Sparkles,
    title: 'Expiry Alerts',
    description: 'Never waste food again with smart notifications for items about to expire',
    color: 'bg-amber-500',
  },
  {
    icon: Bookmark,
    title: 'Save Everything',
    description: 'Save recipes, cooking sessions, and chat conversations for later',
    color: 'bg-teal-500',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="gradient-hero relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-400/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          {/* Nav bar */}
          <nav className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Food<span className="text-primary-200">2</span>Fridge
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-white/80 hover:text-white text-sm font-medium transition-colors px-4 py-2">
                Sign in
              </Link>
              <Link to="/register" className="bg-white text-primary-700 hover:bg-primary-50 text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg hover:shadow-xl">
                Get Started
              </Link>
            </div>
          </nav>

          {/* Hero content */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur rounded-full text-sm text-primary-100 mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4" />
              Powered by GPT-4o Vision AI
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-6 animate-slide-up">
              Your Kitchen,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-200 to-emerald-200">
                Reimagined
              </span>{' '}
              with AI
            </h1>
            <p className="text-lg sm:text-xl text-primary-100/80 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '100ms' }}>
              Scan your fridge, get instant recipe ideas, cook with a real-time AI assistant,
              and never let food go to waste again.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Link
                to="/register"
                className="group bg-white text-primary-700 hover:bg-primary-50 font-bold text-lg px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center gap-2"
              >
                Start for Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="text-white/90 hover:text-white font-medium text-lg px-8 py-4 rounded-2xl border border-white/20 hover:bg-white/10 transition-all"
              >
                I have an account
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16 animate-fade-in" style={{ animationDelay: '400ms' }}>
            {[
              { num: 'AI', label: 'Powered' },
              { num: '∞', label: 'Recipes' },
              { num: '0', label: 'Food Waste' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-black text-white">{stat.num}</div>
                <div className="text-xs text-primary-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Everything you need in your kitchen
          </h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            From scanning your fridge to cooking with real-time AI guidance — Food2Fridge has you covered.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="card p-6 hover:-translate-y-1 group animate-slide-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className={`w-12 h-12 ${feature.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-900 py-20">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to transform your kitchen?
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            Join Food2Fridge and let AI do the heavy lifting.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-bold text-lg px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all"
          >
            Get Started Now
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-950 py-8 text-center text-gray-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <ChefHat className="w-4 h-4" />
          <span className="font-semibold text-gray-400">Food2Fridge</span>
        </div>
        <p>© {new Date().getFullYear()} Food2Fridge. Built with AI.</p>
      </footer>
    </div>
  );
}
