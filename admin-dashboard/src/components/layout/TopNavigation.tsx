'use client';

import React, { useState } from 'react';

interface TopNavigationProps {
  onMenuClick: () => void;
}

export default function TopNavigation({ onMenuClick }: TopNavigationProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      try {
        const response = await fetch(`http://localhost:3001/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        if (data.success) {
          setSearchResults(data.data);
          setShowSearchResults(true);
        } else {
          setSearchResults([]);
          setShowSearchResults(false);
        }
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
        setShowSearchResults(false);
      }
    } else {
      setSearchResults([]);
      setShowSearchResults(false);
    }
  };

  const handleSearchResultClick = (result: any) => {
    setShowSearchResults(false);
    setSearchQuery('');
    // In real app, this would navigate to the specific item
    console.log('Navigating to:', result);
  };

  return (
    <header 
      style={{
        position: 'fixed',
        top: '0px',
        left: '0px',
        right: '0px',
        height: '64px',
        zIndex: 60,
        width: '100%',
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px'
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        maxWidth: '100%',
        overflowX: 'hidden'
      }}>
          {/* Left Section - Logo & Menu */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          minWidth: '0',
          flex: '0 0 auto'
        }}>
            {/* Mobile Menu Button */}
            <button
              onClick={onMenuClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#6b7280',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
              e.currentTarget.style.color = '#111827';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#6b7280';
            }}
          >
            <span className="material-icons" style={{ fontSize: '18px' }}>menu</span>
            </button>

            {/* Company Logo */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: '0'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)',
              flexShrink: '0'
            }}>
              <span className="material-icons" style={{ color: 'white', fontSize: '16px' }}>local_gas_station</span>
              </div>
            <div style={{ minWidth: '0' }}>
              <h1 style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#111827',
                margin: '0',
                lineHeight: '1.2',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>MyFuel</h1>
            </div>
            </div>
          </div>

          {/* Center Section - Search */}
        <div style={{
          flex: '1',
          maxWidth: '400px',
          margin: '0 24px',
          minWidth: '0'
        }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <div style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              pointerEvents: 'none',
              zIndex: '1'
            }}>
              <span className="material-icons" style={{ 
                color: '#9ca3af', 
                fontSize: '18px' 
              }}>search</span>
              </div>
              <input
                type="text"
                placeholder="Search pumps, customers, transactions..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px 0 44px',
                border: '1px solid #d1d5db',
                borderRadius: '10px',
                fontSize: '14px',
                backgroundColor: '#f9fafb',
                color: '#111827',
                outline: 'none',
                transition: 'all 0.2s ease',
                boxSizing: 'border-box',
                maxWidth: '100%'
              }}
              onFocus={(e) => {
                e.target.style.backgroundColor = 'white';
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                if (searchResults.length > 0) {
                  setShowSearchResults(true);
                }
              }}
              onBlur={(e) => {
                e.target.style.backgroundColor = '#f9fafb';
                e.target.style.borderColor = '#d1d5db';
                e.target.style.boxShadow = 'none';
                // Delay hiding results to allow clicking on them
                setTimeout(() => setShowSearchResults(false), 200);
              }}
            />
            
            {/* Search Results Dropdown */}
            {showSearchResults && searchResults.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '48px',
                left: '0',
                right: '0',
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                border: '1px solid #e5e7eb',
                zIndex: 1000,
                maxHeight: '300px',
                overflowY: 'auto'
              }}>
                <div style={{
                  padding: '8px',
                  borderBottom: '1px solid #e5e7eb',
                  backgroundColor: '#f9fafb'
                }}>
                  <h4 style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6b7280',
                    margin: '0',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>Search Results</h4>
                </div>
                <div style={{ padding: '4px' }}>
                  {searchResults.map((result, index) => (
                    <div
                      key={index}
                      onClick={() => handleSearchResultClick(result)}
                      style={{
                        padding: '12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f3f4f6';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        backgroundColor: result.type === 'pump' ? '#dbeafe' : 
                                       result.type === 'customer' ? '#dcfce7' : '#fef3c7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: '0'
                      }}>
                        <span className="material-icons" style={{
                          fontSize: '16px',
                          color: result.type === 'pump' ? '#2563eb' : 
                                 result.type === 'customer' ? '#16a34a' : '#f59e0b'
                        }}>
                          {result.type === 'pump' ? 'local_gas_station' : 
                           result.type === 'customer' ? 'person' : 'receipt_long'}
                        </span>
                      </div>
                      <div style={{ flex: '1', minWidth: '0' }}>
                        <p style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: '#111827',
                          margin: '0',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>{result.name}</p>
                        <p style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          margin: '0',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>{result.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </div>
          </div>

        {/* Right Section - Actions */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minWidth: '0',
          flex: '0 0 auto'
        }}>
            {/* Notifications */}
          <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: showNotifications ? '#eff6ff' : 'transparent',
                color: showNotifications ? '#2563eb' : '#6b7280',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                if (!showNotifications) {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.color = '#111827';
                }
              }}
              onMouseLeave={(e) => {
                if (!showNotifications) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#6b7280';
                }
              }}
            >
              <span className="material-icons" style={{ fontSize: '18px' }}>notifications</span>
              <span style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '8px',
                height: '8px',
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                border: '2px solid white'
              }}></span>
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
              <div 
                style={{
                  position: 'absolute',
                  right: '0px',
                  top: '48px',
                  width: '320px',
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                  border: '1px solid #e5e7eb',
                  zIndex: 70,
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  padding: '16px',
                  borderBottom: '1px solid #e5e7eb',
                  backgroundColor: '#f9fafb'
                }}>
                  <h3 style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#111827',
                    margin: '0'
                  }}>Notifications</h3>
                </div>
                <div style={{
                  padding: '8px',
                  maxHeight: '300px',
                  overflowY: 'auto'
                }}>
                  <div style={{
                    padding: '12px',
                    borderRadius: '8px',
                    transition: 'background-color 0.15s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  >
                    <p style={{
                      fontSize: '13px',
                      color: '#111827',
                      margin: '0 0 4px 0',
                      fontWeight: '500'
                    }}>Pump #3 needs maintenance</p>
                    <p style={{
                      fontSize: '11px',
                      color: '#6b7280',
                      margin: '0'
                    }}>2 minutes ago</p>
                  </div>
                  <div style={{
                    padding: '12px',
                    borderRadius: '8px',
                    transition: 'background-color 0.15s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  >
                    <p style={{
                      fontSize: '13px',
                      color: '#111827',
                      margin: '0 0 4px 0',
                      fontWeight: '500'
                    }}>New customer registered</p>
                    <p style={{
                      fontSize: '11px',
                      color: '#6b7280',
                      margin: '0'
                    }}>5 minutes ago</p>
                  </div>
                  <div style={{
                    padding: '12px',
                    borderRadius: '8px',
                    transition: 'background-color 0.15s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  >
                    <p style={{
                      fontSize: '13px',
                      color: '#111827',
                      margin: '0 0 4px 0',
                      fontWeight: '500'
                    }}>Transaction completed successfully</p>
                    <p style={{
                      fontSize: '11px',
                      color: '#6b7280',
                      margin: '0'
                    }}>10 minutes ago</p>
                  </div>
                  </div>
                </div>
              )}
          </div>

          {/* Quick Actions */}
          <button style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: 'transparent',
            color: '#6b7280',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f3f4f6';
            e.currentTarget.style.color = '#111827';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#6b7280';
          }}
          >
            <span className="material-icons" style={{ fontSize: '18px' }}>more_vert</span>
          </button>
        </div>
      </div>
    </header>
  );
}