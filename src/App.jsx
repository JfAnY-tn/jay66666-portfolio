import { LibraryProvider } from './context/Library';
import ServicesSection from './components/sections/ServicesSection';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

import PortfolioSection from './components/sections/PortfolioSection';
import MotionSection from './components/sections/MotionSection';

import AboutSection from './components/sections/AboutSection';
import TestimonialsSection from './components/sections/TestimonialsSection';
import ContactSection from './components/sections/ContactSection';

export default function App() {
  return (
    <div className="dark min-h-screen bg-cinema-black text-cinema-text">
      <Navbar />
      <LibraryProvider>
        <main className="film-body">
          <PortfolioSection />
          <MotionSection />
          <ServicesSection />
          <AboutSection />
          <TestimonialsSection />
          <ContactSection />
        </main>
      </LibraryProvider>
      <Footer />
    </div>
  );
}
