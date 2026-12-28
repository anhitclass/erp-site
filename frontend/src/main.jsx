import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import './styles/tokens.css';
import './styles/site.css';
import './styles/tools.css';
import './styles/print.css';
import { connectForms } from './site/forms.js';
import { startSophia } from './site/sophia.js';
import Audit from './components/Audit.jsx';
import Automation from './components/Automation.jsx';
import Blueprint from './components/Blueprint.jsx';
import Popup from './components/Popup.jsx';
import Work from './components/Work.jsx';

// The page itself is in index.html. React adds the interactive tools in these places.
const PARTS = {
  'automation-root': <Automation />,
  'planning-root': (
    <>
      <Blueprint />
      <Audit />
    </>
  ),
  'projects-root': <Work />,
  'popup-root': <Popup />,
};
for (const [id, part] of Object.entries(PARTS)) createRoot(document.getElementById(id)).render(<StrictMode>{part}</StrictMode>);

connectForms();
startSophia();
// Loaded last and on its own, so the forms still work if a browser cannot run the 3D scenes.
import('./site/page.js').then(() => {
  // The tools above appear after the browser has handled a link such as /#blueprint, so go there again.
  const target = window.location.hash.length > 1 && document.getElementById(window.location.hash.slice(1));
  if (target) target.scrollIntoView();
});
