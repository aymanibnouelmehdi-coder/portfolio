import { ThemeProvider } from "./context/ThemeContext";
import { Header } from "./components/sections/Header";
import { Hero } from "./components/sections/Hero";
import { About } from "./components/sections/About";
import { Skills } from "./components/sections/Skills";
import { Projects } from "./components/sections/Projects";
import { Certifications } from "./components/sections/Certifications";
import { Journey } from "./components/sections/Journey";
import { Contact } from "./components/sections/Contact";
import { Footer } from "./components/sections/Footer";
import "./index.css";

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-ink-950 text-slate-100 selection:bg-cyan-500/20">
        <Header />
        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Certifications />
          <Journey />
          <Contact />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}

export default App;
