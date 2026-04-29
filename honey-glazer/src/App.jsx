import { useState } from 'react';
import Landing from './Landing';
import GlazeEngine from './GlazeEngine';
import HoneyDrip from './HoneyDrip';

function App() {
  const [userName, setUserName] = useState('');
  const [isGlazing, setIsGlazing] = useState(false);

  const handleStart = (name) => {
    if (name.trim() !== '') {
      setUserName(name);
      setIsGlazing(true);
    }
  };

  return (
    <>
      <HoneyDrip />
      <main>
        {!isGlazing ? (
          <Landing onStart={handleStart} />
        ) : (
          <GlazeEngine userName={userName} />
        )}
      </main>
    </>
  );
}

export default App;