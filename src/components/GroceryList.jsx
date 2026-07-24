import React, { useState } from 'react';
import './GroceryList.css';

const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Meat & Seafood',
  'Grains & Staples',
  'Spices & Seasonings',
  'Other'
];

export default function GroceryList({ 
  items = [], 
  onToggle, 
  onRemove, 
  onClearCompleted, 
  onClearAll 
}) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Count items checked using either 'checked' or 'completed' flag
  const completedCount = items.filter((item) => item.checked || item.completed).length;

  const handleConfirmClearAll = () => {
    if (onClearAll) {
      onClearAll();
    }
    setShowClearConfirm(false);
  };

  return (
    <section className="grocery-section">
      <div className="grocery-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <h3 className="grocery-title">Grocery List</h3>
            <p className="grocery-subtitle">Everything you need to cook your saved recipes.</p>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            {completedCount > 0 && (
              <button className="clear-completed-btn" onClick={onClearCompleted}>
                Clear completed ({completedCount})
              </button>
            )}
            {items.length > 0 && (
              <button 
                className="clear-completed-btn" 
                onClick={() => setShowClearConfirm(true)} 
                style={{ backgroundColor: '#fee2e2', color: '#991b1b', borderColor: '#fca5a5' }}
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Clear All Confirmation Step */}
        {showClearConfirm && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '12px', borderRadius: '8px', margin: '16px 0' }}>
            <p style={{ margin: '0 0 10px 0', color: '#991b1b', fontWeight: 'bold' }}>
              Are you sure you want to clear all grocery items?
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={handleConfirmClearAll} 
                style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
              >
                Yes, Clear All
              </button>
              <button 
                onClick={() => setShowClearConfirm(false)} 
                style={{ background: '#e5e7eb', color: '#374151', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Categorized Items List */}
        {items.length > 0 ? (
          CATEGORIES.map((category) => {
            const categoryItems = items.filter((item) => (item.category || 'Other') === category);
            if (categoryItems.length === 0) return null;

            return (
              <div key={category} className="grocery-category-group" style={{ marginTop: '20px' }}>
                <h4 style={{ fontSize: '1rem', color: '#4b5563', borderBottom: '1px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                  {category}
                </h4>
                <ul className="grocery-list">
                  {categoryItems.map((item) => {
                    const isChecked = item.checked || item.completed;

                    return (
                      <li key={item.id} className={`grocery-item ${isChecked ? 'checked' : ''}`}>
                        <label className="checkbox-label">
                          <input 
                            type="checkbox" 
                            className="checkbox-input" 
                            checked={isChecked} 
                            onChange={() => onToggle(item.id)} 
                          />
                          <span className="custom-checkbox"></span>
                          <span className="item-details">
                            <span className="item-text">{item.name}</span>
                            {item.quantity && <span className="item-quantity">{item.quantity}</span>}
                          </span>
                        </label>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {/* Category Tag */}
                          <span style={{ fontSize: '0.75rem', background: '#f3f4f6', color: '#6b7280', padding: '2px 8px', borderRadius: '12px' }}>
                            {item.category || 'Other'}
                          </span>
                          <button 
                            className="remove-item-btn" 
                            onClick={() => onRemove(item.id)} 
                            aria-label={`Remove ${item.name}`}
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        ) : (
          <div className="empty-grocery-list">
            <span aria-hidden="true">◌</span>
            <p>Your grocery list is empty.</p>
            <small>Add ingredients from a recipe to get started.</small>
          </div>
        )}
      </div>
    </section>
  );
}