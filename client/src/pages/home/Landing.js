// src/pages/Landing.jsx
import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

const Landing = () => {
  const [animationsReady, setAnimationsReady] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const heroRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setAnimationsReady(true), 100);
    
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    const handleMouseMove = (e) => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        setMousePosition({
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height,
        });
      }
    };
    
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("mousemove", handleMouseMove);
    
    // Auto-rotate features
    const featureInterval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 3);
    }, 4000);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      clearInterval(featureInterval);
    };
  }, []);

  const features = [
    {
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      title: "3D Visualization",
      description: "Transform blueprints into interactive 3D models. Walk through projects in virtual reality before construction begins.",
      stats: "10x faster client approvals",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      title: "AI-Powered Analytics",
      description: "Predict cost overruns, optimize schedules, and identify risks before they impact your project timeline.",
      stats: "30% cost reduction average",
      color: "from-amber-500 to-orange-500"
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      title: "Real-Time Collaboration",
      description: "Connect architects, contractors, and clients in one unified platform with live updates and instant notifications.",
      stats: "5x faster decision making",
      color: "from-yellow-500 to-amber-500"
    }
  ];

  const testimonials = [
    {
      quote: "builderSync cut our project timeline by 40%. The 3D visualization alone saved us countless revision cycles.",
      author: "Sarah Chen",
      role: "Principal Architect",
      company: "Urban Design Studio",
      image: "SC"
    },
    {
      quote: "The AI analytics predicted a major material shortage 3 weeks before it hit. Saved our project $2.3M.",
      author: "Marcus Johnson",
      role: "Construction Director",
      company: "Apex Builders",
      image: "MJ"
    },
    {
      quote: "Finally, a tool that brings all stakeholders together. Our client satisfaction scores jumped 85%.",
      author: "Elena Rodriguez",
      role: "Project Manager",
      company: "Summit Development",
      image: "ER"
    }
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: "49",
      period: "month",
      description: "Perfect for independent contractors",
      features: [
        "Up to 5 active projects",
        "Basic 3D visualization",
        "10GB cloud storage",
        "Email support",
        "Mobile app access"
      ],
      cta: "Start Free Trial",
      popular: false
    },
    {
      name: "Professional",
      price: "149",
      period: "month",
      description: "For growing construction firms",
      features: [
        "Unlimited projects",
        "Advanced 3D & VR",
        "AI cost prediction",
        "100GB cloud storage",
        "Priority support",
        "Team collaboration (up to 25)",
        "Custom branding"
      ],
      cta: "Get Started",
      popular: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "contact us",
      description: "For large-scale operations",
      features: [
        "Everything in Professional",
        "Unlimited team members",
        "Dedicated account manager",
        "Custom integrations",
        "On-premise deployment",
        "Advanced security & compliance",
        "24/7 phone support"
      ],
      cta: "Contact Sales",
      popular: false
    }
  ];

  return (
    <div className="bg-builderSync-dark text-builderSync-text font-inter overflow-x-hidden">
      {/* Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-6 focus:py-3 focus:bg-builderSync-accent focus:text-builderSync-dark focus:rounded-lg focus:font-bold focus:shadow-2xl"
      >
        Skip to main content
      </a>

      {/* Premium Navbar */}
      <nav
        aria-label="Main navigation"
        className={`fixed top-0 w-full flex justify-between items-center px-6 lg:px-12 py-4 z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-builderSync-dark/98 backdrop-blur-xl shadow-2xl border-b border-builderSync-accent/20"
            : "bg-transparent"
        }`}
      >
        <div className="flex items-center gap-12">
          <Link
            to="/"
            className="flex items-center gap-3 group"
            aria-label="builderSync home"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-builderSync-accent blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
              <div className="relative w-10 h-10 bg-gradient-to-br from-builderSync-accent to-builderSync-hover rounded-lg flex items-center justify-center font-bold text-builderSync-dark text-xl">
                B
              </div>
            </div>
            <span className="text-2xl font-bold group-hover:text-builderSync-accent transition-colors duration-300">
              builderSync
            </span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium hover:text-builderSync-accent transition-colors duration-200">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium hover:text-builderSync-accent transition-colors duration-200">
              How It Works
            </a>
            <a href="#pricing" className="text-sm font-medium hover:text-builderSync-accent transition-colors duration-200">
              Pricing
            </a>
            <a href="#testimonials" className="text-sm font-medium hover:text-builderSync-accent transition-colors duration-200">
              Testimonials
            </a>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Link
            to="/signin"
            className="hidden sm:block text-sm font-medium hover:text-builderSync-accent transition-colors duration-200"
          >
            Sign In
          </Link>
          <Link
            to="/signin"
            className="relative group px-6 py-2.5 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-lg font-bold overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-builderSync-accent/50 hover:scale-105"
          >
            <span className="relative z-10">Get Started</span>
            <div className="absolute inset-0 bg-gradient-to-r from-builderSync-hover to-builderSync-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </Link>
        </div>
      </nav>

      {/* Hero Section - Ultra Premium */}
      <section
        id="main-content"
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center pt-24 pb-20 px-6 overflow-hidden"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x * 100}% ${mousePosition.y * 100}%, rgba(255, 127, 80, 0.15), transparent 50%)`
        }}
      >
        {/* Animated Background Grid */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(255, 127, 80, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 127, 80, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
            animation: 'gridMove 20s linear infinite'
          }}></div>
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-builderSync-accent/10 rounded-full blur-3xl animate-float"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-builderSync-hover/10 rounded-full blur-3xl animate-float-delayed"></div>
          <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-builderSync-accent/5 rounded-full blur-3xl animate-float-slow"></div>
        </div>

        {/* Hero Content */}
        <div className="max-w-7xl mx-auto text-center relative z-10">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-builderSync-card/80 backdrop-blur-sm border border-builderSync-accent/30 mb-8 animate-fade-in">
            <div className="flex -space-x-2">
              {['#ff7f50', '#ffb347', '#ff6347'].map((color, i) => (
                <div
                  key={i}
                  className="w-6 h-6 rounded-full border-2 border-builderSync-dark"
                  style={{ backgroundColor: color }}
                ></div>
              ))}
            </div>
            <span className="text-sm font-semibold">
              <span className="text-builderSync-accent">10,000+</span> professionals building with us
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-8 leading-[1.1] animate-slide-in">
            <span className="block">Build Smarter.</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-builderSync-accent via-builderSync-hover to-builderSync-accent bg-[length:200%_auto] animate-gradient">
              Ship Faster.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl sm:text-2xl md:text-3xl text-builderSync-text/80 mb-12 max-w-4xl mx-auto leading-relaxed animate-slide-in [animation-delay:200ms]">
            The all-in-one platform that transforms construction chaos into{" "}
            <span className="text-builderSync-accent font-bold">crystal-clear collaboration</span>
            {" "}with AI-powered insights.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-5 items-center justify-center mb-16 animate-slide-in [animation-delay:400ms]">
            <Link
              to="/signin"
              className="group relative px-10 py-5 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl text-lg font-bold overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-builderSync-accent/50 min-w-[240px]"
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                Start Free Trial
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-builderSync-hover to-builderSync-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>
            
            <button className="group px-10 py-5 bg-builderSync-card/80 backdrop-blur-sm text-builderSync-text rounded-xl text-lg font-bold border-2 border-builderSync-border hover:border-builderSync-accent transition-all duration-300 flex items-center gap-3 min-w-[240px] justify-center hover:scale-105">
              <div className="w-12 h-12 bg-builderSync-accent/20 rounded-full flex items-center justify-center group-hover:bg-builderSync-accent/30 transition-colors duration-300">
                <svg className="w-6 h-6 text-builderSync-accent" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                </svg>
              </div>
              <span>Watch Demo</span>
            </button>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-60 animate-fade-in [animation-delay:600ms]">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-sm font-semibold">4.9/5 on Capterra</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-sm font-semibold">SOC 2 Certified</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span className="text-sm font-semibold">99.9% Uptime</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 animate-fade-in [animation-delay:800ms]">
            {[
              { value: "10K+", label: "Active Projects" },
              { value: "$2.5B", label: "Projects Managed" },
              { value: "40%", label: "Time Saved" },
              { value: "98%", label: "Client Satisfaction" }
            ].map((stat, index) => (
              <div key={index} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-builderSync-accent/20 to-transparent rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative bg-builderSync-card/50 backdrop-blur-sm p-6 rounded-2xl border border-builderSync-border group-hover:border-builderSync-accent transition-all duration-300">
                  <div className="text-3xl md:text-4xl font-black text-builderSync-accent mb-2">
                    {stat.value}
                  </div>
                                  <div className="text-sm text-builderSync-text/70 font-medium">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-builderSync-text/50 font-semibold">SCROLL TO EXPLORE</span>
            <svg className="w-6 h-6 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </section>

      {/* Interactive Features Showcase */}
      <section id="features" className="py-32 px-6 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-b from-builderSync-dark via-builderSync-card/30 to-builderSync-dark"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <div className="text-center mb-20">
            <span className="inline-block px-6 py-3 rounded-full bg-builderSync-accent/10 border border-builderSync-accent/20 text-builderSync-accent text-sm font-bold mb-6 uppercase tracking-wider">
              Powerful Features
            </span>
            <h2 className="text-4xl md:text-6xl font-black mb-6">
              Everything You Need,
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-builderSync-accent to-builderSync-hover">
                Nothing You Don't
              </span>
            </h2>
            <p className="text-xl text-builderSync-text/70 max-w-3xl mx-auto">
              Purpose-built tools that eliminate complexity and accelerate construction timelines
            </p>
          </div>

          {/* Interactive Feature Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`group relative bg-builderSync-card rounded-3xl p-8 border-2 transition-all duration-500 cursor-pointer ${
                  activeFeature === index
                    ? "border-builderSync-accent shadow-2xl shadow-builderSync-accent/30 scale-105"
                    : "border-builderSync-border hover:border-builderSync-accent/50"
                }`}
                onClick={() => setActiveFeature(index)}
                onMouseEnter={() => setActiveFeature(index)}
              >
                {/* Gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 rounded-3xl transition-opacity duration-500`}></div>
                
                <div className="relative z-10">
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 text-builderSync-dark`}>
                    {feature.icon}
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl font-bold mb-4 group-hover:text-builderSync-accent transition-colors duration-300">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="text-builderSync-text/80 leading-relaxed mb-6">
                    {feature.description}
                  </p>

                  {/* Stats Badge */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-builderSync-accent/10 border border-builderSync-accent/30">
                    <svg className="w-4 h-4 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    <span className="text-sm font-bold text-builderSync-accent">
                      {feature.stats}
                    </span>
                  </div>

                  {/* Learn More Link */}
                  <button className="mt-6 text-builderSync-accent font-semibold flex items-center gap-2 group/link">
                    Learn more
                    <svg className="w-4 h-4 group-hover/link:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                {/* Active indicator */}
                {activeFeature === index && (
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-2 h-2 bg-builderSync-accent rounded-full animate-pulse"></div>
                )}
              </div>
            ))}
          </div>

          {/* Feature Progress Indicators */}
          <div className="flex justify-center gap-3">
            {features.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveFeature(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeFeature === index
                    ? "w-12 bg-builderSync-accent"
                    : "w-2 bg-builderSync-border hover:bg-builderSync-accent/50"
                }`}
                aria-label={`View feature ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Timeline */}
      <section id="how-it-works" className="py-32 px-6 bg-builderSync-card relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ff7f50' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <div className="text-center mb-20">
            <span className="inline-block px-6 py-3 rounded-full bg-builderSync-accent/10 border border-builderSync-accent/20 text-builderSync-accent text-sm font-bold mb-6 uppercase tracking-wider">
              Simple Process
            </span>
            <h2 className="text-4xl md:text-6xl font-black mb-6">
              From Blueprint to Reality
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-builderSync-accent to-builderSync-hover">
                In Four Steps
              </span>
            </h2>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-builderSync-accent via-builderSync-hover to-builderSync-accent transform -translate-x-1/2 hidden md:block"></div>

            {/* Steps */}
            <div className="space-y-24">
              {[
                {
                  step: "01",
                  title: "Upload Your Plans",
                  description: "Import 2D blueprints, CAD files, or sketches. Our AI instantly recognizes dimensions and structures.",
                  icon: (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  ),
                  align: "left"
                },
                {
                  step: "02",
                  title: "Generate 3D Models",
                  description: "Watch as your plans transform into interactive 3D models in seconds. Add materials, lighting, and walk through virtually.",
                  icon: (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  ),
                  align: "right"
                },
                {
                  step: "03",
                  title: "Collaborate & Optimize",
                  description: "Invite stakeholders, get instant feedback, and let AI suggest cost-saving alternatives and timeline optimizations.",
                  icon: (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  ),
                  align: "left"
                },
                {
                  step: "04",
                  title: "Build with Confidence",
                  description: "Track progress in real-time, manage resources, and deliver on time with predictive analytics keeping you ahead.",
                  icon: (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  align: "right"
                }
              ].map((item, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-8 ${
                    item.align === "right" ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Content */}
                  <div className={`flex-1 ${item.align === "right" ? "md:text-right" : ""}`}>
                    <div className="inline-block">
                      <span className="text-6xl font-black text-builderSync-accent/20 mb-4 block">
                        {item.step}
                      </span>
                      <h3 className="text-3xl font-bold mb-4">{item.title}</h3>
                      <p className="text-lg text-builderSync-text/80 leading-relaxed max-w-md">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Center Node */}
                  <div className="relative flex-shrink-0 hidden md:block">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-builderSync-accent to-builderSync-hover flex items-center justify-center text-builderSync-dark shadow-2xl shadow-builderSync-accent/50 relative z-10">
                      {item.icon}
                    </div>
                    <div className="absolute inset-0 rounded-full bg-builderSync-accent/30 animate-ping"></div>
                  </div>

                  {/* Spacer */}
                  <div className="flex-1 hidden md:block"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / Testimonials */}
      <section id="testimonials" className="py-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-builderSync-dark via-builderSync-accent/5 to-builderSync-dark"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <div className="text-center mb-20">
            <span className="inline-block px-6 py-3 rounded-full bg-builderSync-accent/10 border border-builderSync-accent/20 text-builderSync-accent text-sm font-bold mb-6 uppercase tracking-wider">
              Testimonials
            </span>
            <h2 className="text-4xl md:text-6xl font-black mb-6">
              Loved by Industry Leaders
            </h2>
            <p className="text-xl text-builderSync-text/70 max-w-3xl mx-auto">
              Join thousands of construction professionals who've transformed their workflows
            </p>
          </div>

          {/* Testimonial Cards */}
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="group relative bg-builderSync-card rounded-3xl p-8 border border-builderSync-border hover:border-builderSync-accent transition-all duration-300 hover:shadow-2xl hover:shadow-builderSync-accent/20 hover:-translate-y-2"
              >
                {/* Quote icon */}
                <svg
                  className="w-12 h-12 text-builderSync-accent/20 mb-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                </svg>

                {/* Testimonial text */}
                <p className="text-lg text-builderSync-text/90 mb-8 leading-relaxed">
                  "{testimonial.quote}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-builderSync-accent to-builderSync-hover flex items-center justify-center text-builderSync-dark font-bold text-lg">
                    {testimonial.image}
                  </div>
                  <div>
                    <div className="font-bold text-builderSync-text">
                      {testimonial.author}
                    </div>
                    <div className="text-sm text-builderSync-text/60">
                      {testimonial.role}
                    </div>
                    <div className="text-sm text-builderSync-accent">
                      {testimonial.company}
                    </div>
                  </div>
                </div>

                {/* 5-star rating */}
                <div className="flex gap-1 mt-6">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-5 h-5 text-yellow-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Trust logos */}
          <div className="mt-20 text-center">
            <p className="text-sm text-builderSync-text/50 mb-8 uppercase tracking-wider font-semibold">
              Trusted by leading companies
            </p>
            <div className="flex flex-wrap justify-center items-center gap-12 opacity-40">
              {['Company A', 'Company B', 'Company C', 'Company D', 'Company E'].map((company, i) => (
                <div key={i} className="text-2xl font-bold">{company}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-6 bg-builderSync-card relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <div className="text-center mb-20">
            <span className="inline-block px-6 py-3 rounded-full bg-builderSync-accent/10 border border-builderSync-accent/20 text-builderSync-accent text-sm font-bold mb-6 uppercase tracking-wider">
              Pricing
            </span>
            <h2 className="text-4xl md:text-6xl font-black mb-6">
              Plans That Scale
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-builderSync-accent to-builderSync-hover">
                With Your Business
              </span>
            </h2>
            <p className="text-xl text-builderSync-text/70 max-w-3xl mx-auto mb-8">
              Start free, upgrade when you're ready. No hidden fees, cancel anytime.
            </p>
                        {/* Billing toggle */}
            <div className="inline-flex items-center gap-4 bg-builderSync-dark rounded-full p-2 border border-builderSync-border">
              <button className="px-6 py-2 rounded-full bg-builderSync-accent text-builderSync-dark font-semibold">
                Monthly
              </button>
              <button className="px-6 py-2 rounded-full text-builderSync-text/60 font-semibold hover:text-builderSync-text transition-colors duration-200">
                Annual <span className="text-builderSync-accent text-xs">(Save 20%)</span>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative rounded-3xl p-8 transition-all duration-300 ${
                  plan.popular
                    ? "bg-gradient-to-br from-builderSync-accent/20 to-builderSync-hover/20 border-2 border-builderSync-accent shadow-2xl shadow-builderSync-accent/30 scale-105 md:scale-110"
                    : "bg-builderSync-dark border-2 border-builderSync-border hover:border-builderSync-accent/50"
                }`}
              >
                {/* Popular badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="px-6 py-2 bg-gradient-to-r from-builderSync-accent to-builderSync-hover rounded-full text-builderSync-dark text-sm font-bold shadow-lg">
                      MOST POPULAR
                    </div>
                  </div>
                )}

                <div className="text-center mb-8">
                  {/* Plan name */}
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-builderSync-text/60 mb-6">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-2">
                    {plan.price === "Custom" ? (
                      <div className="text-5xl font-black text-builderSync-accent">
                        Custom
                      </div>
                    ) : (
                      <>
                        <span className="text-5xl font-black text-builderSync-accent">
                          ${plan.price}
                        </span>
                        <span className="text-builderSync-text/60 text-lg">
                          /{plan.period}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Features list */}
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-start gap-3">
                      <svg
                        className="w-6 h-6 text-builderSync-accent flex-shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-builderSync-text/80">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA button */}
                <Link
                  to="/signin"
                  className={`block w-full py-4 rounded-xl text-center font-bold transition-all duration-300 ${
                    plan.popular
                      ? "bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark hover:shadow-lg hover:shadow-builderSync-accent/50 hover:scale-105"
                      : "bg-builderSync-card border-2 border-builderSync-accent text-builderSync-accent hover:bg-builderSync-accent hover:text-builderSync-dark"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* Money-back guarantee */}
          <div className="text-center">
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-builderSync-dark border border-builderSync-border">
              <svg className="w-6 h-6 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-sm font-semibold">
                30-day money-back guarantee • No questions asked
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 px-6 relative">
        <div className="max-w-4xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <span className="inline-block px-6 py-3 rounded-full bg-builderSync-accent/10 border border-builderSync-accent/20 text-builderSync-accent text-sm font-bold mb-6 uppercase tracking-wider">
              FAQ
            </span>
            <h2 className="text-4xl md:text-5xl font-black mb-6">
              Got Questions?
            </h2>
            <p className="text-xl text-builderSync-text/70">
              We've got answers. Can't find what you're looking for?{" "}
              <Link to="/contact" className="text-builderSync-accent hover:underline font-semibold">
                Contact our team
              </Link>
            </p>
          </div>

          {/* FAQ Items */}
          <div className="space-y-6">
            {[
              {
                question: "How long does it take to set up builderSync?",
                answer: "Most teams are up and running in under 15 minutes. Our onboarding wizard guides you through importing your first project, and our support team is available 24/7 for personalized help."
              },
              {
                question: "Can I import existing CAD files?",
                answer: "Absolutely! builderSync supports all major CAD formats including DWG, DXF, Revit, SketchUp, and more. Our AI automatically converts 2D plans into interactive 3D models."
              },
              {
                question: "Is my data secure?",
                answer: "Yes. We use bank-level AES-256 encryption, are SOC 2 Type II certified, and comply with GDPR. Your data is backed up in real-time across multiple secure data centers."
              },
              {
                question: "Can I cancel anytime?",
                answer: "Yes, cancel anytime with one click. No contracts, no cancellation fees. Export all your data before you go. We also offer a 30-day money-back guarantee on annual plans."
              },
              {
                question: "Do you offer training for my team?",
                answer: "Professional and Enterprise plans include personalized training sessions. We also have a comprehensive knowledge base, video tutorials, and weekly live webinars for all users."
              }
            ].map((faq, index) => (
              <details
                key={index}
                className="group bg-builderSync-card rounded-2xl border border-builderSync-border hover:border-builderSync-accent transition-all duration-300"
              >
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <h3 className="text-lg font-bold pr-4">{faq.question}</h3>
                  <svg
                    className="w-6 h-6 text-builderSync-accent transform group-open:rotate-180 transition-transform duration-300 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-6 pb-6">
                  <p className="text-builderSync-text/80 leading-relaxed">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-32 px-6 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-builderSync-accent/20 via-builderSync-dark to-builderSync-hover/20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-builderSync-accent/20 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-builderSync-hover/20 rounded-full blur-3xl animate-float-delayed"></div>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-black mb-8 leading-tight">
            Ready to Build the{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-builderSync-accent to-builderSync-hover">
              Future?
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-builderSync-text/80 mb-12 max-w-3xl mx-auto leading-relaxed">
            Join 10,000+ construction professionals who've transformed their workflows with builderSync.
            <br />
            Start your free 14-day trial today—no credit card required.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 items-center justify-center mb-12">
            <Link
              to="/signin"
              className="group relative px-10 py-5 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl text-lg font-bold overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-builderSync-accent/50 min-w-[260px]"
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                Start Free Trial
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-builderSync-hover to-builderSync-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>

            <Link
              to="/demo"
              className="px-10 py-5 bg-builderSync-card/80 backdrop-blur-sm text-builderSync-text rounded-xl text-lg font-bold border-2 border-builderSync-border hover:border-builderSync-accent transition-all duration-300 min-w-[260px] hover:scale-105"
            >
              Schedule Demo
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-builderSync-text/60">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Free 14-day trial
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-builderSync-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Cancel anytime
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-builderSync-card py-20 px-6 border-t border-builderSync-border">
        <div className="max-w-7xl mx-auto">
          {/* Main footer content */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-12 mb-16">
            {/* Brand column */}
            <div className="col-span-2">
              <Link to="/" className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-builderSync-accent to-builderSync-hover rounded-lg flex items-center justify-center font-bold text-builderSync-dark text-xl">
                  B
                </div>
                <span className="text-2xl font-bold">builderSync</span>
              </Link>
              <p className="text-builderSync-text/70 mb-6 max-w-sm leading-relaxed">
                Empowering construction professionals with next-generation tools for project visualization, collaboration, and management.
              </p>
              <div className="flex gap-4">
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-builderSync-dark border border-builderSync-border hover:border-builderSync-accent flex items-center justify-center transition-all duration-200 hover:scale-110"
                  aria-label="Twitter"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                  </svg>
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-builderSync-dark border border-builderSync-border hover:border-builderSync-accent flex items-center justify-center transition-all duration-200 hover:scale-110"
                  aria-label="LinkedIn"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-builderSync-dark border border-builderSync-border hover:border-builderSync-accent flex items-center justify-center transition-all duration-200 hover:scale-110"
                  aria-label="YouTube"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23 12s0-3.85-.46-5.58A2.9 2.9 0 0020.5 4.4C18.77 4 12 4 12 4s-6.77 0-8.5.46a2.9 2.9 0 00-2.04 2.04C1 8.15 1 12 1 12s0 3.85.46 5.58a2.9 2.9 0 002.04 2.04C5.23 20 12 20 12 20s6.77 0 8.5-.46a2.9 2.9 0 002.04-2.04C23 15.85 23 12 23 12zM10 15.5v-7L16 12l-6 3.5z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Product column */}
            <div>
              <h4 className="text-lg font-bold mb-4 text-builderSync-accent">Product</h4>
              <ul className="space-y-3">
                {['Features', 'Pricing', 'Integrations', 'Changelog', 'Roadmap'].map((item) => (
                  <li key={item}>
                    <Link
                      to={`/${item.toLowerCase()}`}
                      className="text-builderSync-text/70 hover:text-builderSync-accent transition-colors duration-200"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company column */}
            <div>
              <h4 className="text-lg font-bold mb-4 text-builderSync-accent">Company</h4>
              <ul className="space-y-3">
                {['About', 'Blog', 'Careers', 'Press', 'Contact'].map((item) => (
                  <li key={item}>
                    <Link
                      to={`/${item.toLowerCase()}`}
                      className="text-builderSync-text/70 hover:text-builderSync-accent transition-colors duration-200"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources column */}
            <div>
              <h4 className="text-lg font-bold mb-4 text-builderSync-accent">Resources</h4>
              <ul className="space-y-3">
                {['Documentation', 'API Reference', 'Community', 'Support', 'Status'].map((item) => (
                  <li key={item}>
                    <Link
                      to={`/${item.toLowerCase().replace(' ', '-')}`}
                      className="text-builderSync-text/70 hover:text-builderSync-accent transition-colors duration-200"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-8 border-t border-builderSync-border flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-builderSync-text/60">
              © 2025 builderSync. All rights reserved.
            </p>
                        <div className="flex gap-6 text-sm">
              <Link
                to="/privacy"
                className="text-builderSync-text/60 hover:text-builderSync-accent transition-colors duration-200"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className="text-builderSync-text/60 hover:text-builderSync-accent transition-colors duration-200"
              >
                Terms of Service
              </Link>
              <Link
                to="/cookies"
                className="text-builderSync-text/60 hover:text-builderSync-accent transition-colors duration-200"
              >
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;