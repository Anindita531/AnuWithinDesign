import AnuVideoStudio from './components/AnuVideoStudio';
import AnuWithinStudio from './components/AnuWithinStudio';
import AnuWithinStudioPro from './components/AnuWithinStudioPro';
import AnuWithinStudioUltimate from './components/AnuWithinStudioUltimate';
import AnuWithinVideoStudio from './components/AnuWithinVideoStudio';
import Home from './components/Home';
import MoodQuote from './components/MoodQuote';
import QuoteGenerator from './components/QuoteGenerator';
import { Route, Routes } from 'react-router-dom';

// Route: /quote-generator

function App() {
 return(
     <Routes>
       <Route path="/quote-generator" element={<QuoteGenerator />} />
        <Route path="/" element={ <Home />} />
        <Route path="/all-generators" element={<AnuWithinStudioPro />} />
        <Route path="/post-generator" element={<AnuWithinStudio />} />
        <Route path="/anu-generators" element= {<AnuWithinStudioUltimate />} />
        <Route path="/anu-within-studio" element={ <AnuVideoStudio /> } />
        <Route path="/anu-video" element={<AnuWithinVideoStudio />} />
        <Route path="/mood-quote-ai" element={<MoodQuote/>}/>
    </Routes>
   );

}
export default App;