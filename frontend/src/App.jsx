import { SiteProvider } from './lib/site.jsx';
import AiFlow from './components/AiFlow.jsx';
import Audit from './components/Audit.jsx';
import Automation from './components/Automation.jsx';
import Blueprint from './components/Blueprint.jsx';
import BusinessCase from './components/BusinessCase.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import Hero from './components/Hero.jsx';
import LinePlan from './components/LinePlan.jsx';
import Industries from './components/Industries.jsx';
import Nav from './components/Nav.jsx';
import Popup from './components/Popup.jsx';
import Process from './components/Process.jsx';
import Reviews from './components/Reviews.jsx';
import Solutions from './components/Solutions.jsx';
import SophiaChat from './components/SophiaChat.jsx';
import SophiaFeature from './components/SophiaFeature.jsx';
import Work from './components/Work.jsx';

// Page order: what we do, who for, how automation helps, proof, free planning tools, how we work, contact.
export default function App() {
  return (
    <SiteProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <LinePlan />
        <Solutions />
        <Industries />
        <AiFlow />
        <Automation />
        <SophiaFeature />
        <Work />
        <Blueprint />
        <Audit />
        <Process />
        <BusinessCase />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <SophiaChat />
      <Popup />
    </SiteProvider>
  );
}
