import { useEffect, useState } from 'react';
import './Header.css';

export default function Header({
  onHomeClick,
  onGroceryClick,
  onHistoryClick,
  onFavoritesClick,
  groceryCount,
  favoriteCount,
  currentView,
}) {
  const [isSolid, setIsSolid] = useState(false);

  useEffect(() => {
    let frame;

    const updateHeader = () => {
      frame = undefined;
      const main = document.getElementById('main-content');
      setIsSolid(Boolean(main && main.getBoundingClientRect().top <= 88));
    };

    const handleScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateHeader);
    };

    updateHeader();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className={`header ${isSolid ? 'header--solid' : ''}`}>
      <div className="header-container">
        <button onClick={onHomeClick} className="logo" aria-label="Culinare home">
          <img src="/culinare-logo.png" alt="Culinare" width="1254" height="1254" decoding="async" />
        </button>
        <nav className="nav" aria-label="Primary navigation">
          <button onClick={onHomeClick} className="nav-link" aria-current={currentView === 'search' ? 'page' : undefined}>Discover</button>
          <button onClick={onHistoryClick} className="nav-link" aria-current={currentView === 'history' ? 'page' : undefined}>History</button>
          <button onClick={onFavoritesClick} className="nav-link" aria-current={currentView === 'favorites' ? 'page' : undefined}>
            Favorites{favoriteCount > 0 && <span className="nav-count">{favoriteCount}</span>}
          </button>
          <button onClick={onGroceryClick} className="nav-link" aria-current={currentView === 'grocery' ? 'page' : undefined}>
            Grocery List{groceryCount > 0 && <span className="nav-count">{groceryCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
