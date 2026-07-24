import React from 'react';
import './Header.css';

export default function Header({ onHomeClick, onGroceryClick, onHistoryClick, onFavoritesClick, groceryCount, favoriteCount }) {
  return (
    <header className="header">
      <div className="header-container">
        <button onClick={onHomeClick} className="logo" style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0}}>Culinare.</button>
        <nav className="nav">
          <button onClick={onHomeClick} className="nav-link" style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0}}>Discover</button>
          <button onClick={onHistoryClick} className="nav-link" style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0}}>History</button>
          <button onClick={onFavoritesClick} className="nav-link" style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0}}>
            Favorites{favoriteCount ? ` (${favoriteCount})` : ''}
          </button>
          <button onClick={onGroceryClick} className="nav-link" style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0}}>
            Grocery List{groceryCount ? ` (${groceryCount})` : ''}
          </button>
        </nav>
      </div>
    </header>
  );
}
