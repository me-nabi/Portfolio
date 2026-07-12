import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import Skills from './components/Skills/Skills';
import Experience from './components/Experience/Experience';
import Projects from './components/Projects/Projects';
import Achievements from './components/Achievements/Achievements';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import './index.css';

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />

        <div className="page-stack">
          <Experience />
          <Projects />
          <Skills />
          <Achievements />
          <Contact />
        </div>
      </main>

      <Footer />
    </>
  );
}

export default App;
