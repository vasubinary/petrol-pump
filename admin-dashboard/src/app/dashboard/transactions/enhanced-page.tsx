'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EnhancedTransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [transactionsPerPage, setTransactionsPerPage] = useState(10);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info', message: string} | null>(null);

  // Fetch transactions from API
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:3001/api/transactions');
        const data = await response.json();
        
        if (data.success && data.data) {
          setTransactions(data.data);
          console.log('Fetched transactions:', data.data.length);
        } else {
          setError('Failed to fetch transactions');
        }
      } catch (err) {
        console.error('Error fetching transactions:', err);
        setError('Failed to fetch transactions');
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Force viewport containment
  useEffect(() => {
    const forceContainment = () => {
      document.body.style.overflowX = 'hidden';
      document.body.style.maxWidth = '100vw';
      document.body.style.width = '100vw';
      
      const allElements = document.querySelectorAll('*');
      allElements.forEach(el => {
        const element = el as HTMLElement;
        element.style.maxWidth = '100%';
        element.style.overflowX = 'hidden';
        element.style.boxSizing = 'border-box';
      });
    };

    forceContainment();
    window.addEventListener('resize', forceContainment);
    
    return () => {
      window.removeEventListener('resize', forceContainment);
    };
  }, []);

  // Calculate stats
  const totalTransactions = transactions.length;
  const completedTransactions = transactions.filter(t => t.status === 'COMPLETED').length;
  const pendingTransactions = transactions.filter(t => t.status === 'PENDING').length;
  const totalRevenue = transactions
    .filter(t => t.status === 'COMPLETED')
    .reduce((sum, t) => sum + (t.totalAmount || 0), 0);

  // Pagination logic
  const totalPages = Math.ceil(totalTransactions / transactionsPerPage);
  const startIndex = (currentPage - 1) * transactionsPerPage;
  const endIndex = startIndex + transactionsPerPage;
  const currentTransactions = showAllTransactions ? transactions : transactions.slice(startIndex, endIndex);

  const handleTransactionClick = (transaction: any) => {
    setSelectedTransaction(transaction);
    setShowDetailsModal(true);
  };

  const handleViewAllTransactions = () => {
    setShowAllTransactions(!showAllTransactions);
    setCurrentPage(1);
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Helper functions for styling
  const getStatusBg = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#dcfce7';
      case 'PENDING': return '#fef3c7';
      case 'FAILED': return '#fecaca';
      default: return '#f3f4f6';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#166534';
      case 'PENDING': return '#92400e';
      case 'FAILED': return '#991b1b';
      default: return '#374151';
    }
  };

  const getPaymentMethodBg = (method: string) => {
    switch (method) {
      case 'CASH': return '#dcfce7';
      case 'CARD': return '#dbeafe';
      case 'UPI': return '#fef3c7';
      case 'WALLET': return '#f3e8ff';
      default: return '#f3f4f6';
    }
  };

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case 'CASH': return '#166534';
      case 'CARD': return '#1d4ed8';
      case 'UPI': return '#92400e';
      case 'WALLET': return '#7c3aed';
      default: return '#374151';
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px',
        width: '100%'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ color: '#6b7280', fontSize: '16px' }}>Loading transactions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px',
        width: '100%'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          padding: '20px',
          backgroundColor: '#fef2f2',
          borderRadius: '8px',
          border: '1px solid #fecaca'
        }}>
          <span className="material-icons" style={{ fontSize: '48px', color: '#ef4444' }}>error</span>
          <p style={{ color: '#991b1b', fontSize: '16px', margin: '0' }}>Error: {error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '8px 16px',
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#f8fafc',
      minHeight: 'calc(100vh - 64px)',
      boxSizing: 'border-box',
      width: '100%',
      maxWidth: '100%',
      overflowX: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h2 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#111827',
            margin: '0 0 4px 0'
          }}>Transaction Management</h2>
          <p style={{
            fontSize: '14px',
            color: '#6b7280',
            margin: '0'
          }}>Monitor and manage all fuel transactions</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px',
        width: '100%',
        maxWidth: '100%'
      }}>
        {/* Total Revenue */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: '#e0f2fe',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span className="material-icons" style={{ fontSize: '24px', color: '#0ea5e9' }}>account_balance_wallet</span>
          </div>
          <div>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: '0 0 4px 0'
            }}>Total Revenue</p>
            <p style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#111827',
              margin: '0'
            }}>₹{totalRevenue.toLocaleString()}</p>
          </div>
        </div>

        {/* Total Transactions */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: '#eef2ff',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span className="material-icons" style={{ fontSize: '24px', color: '#4f46e5' }}>receipt_long</span>
          </div>
          <div>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: '0 0 4px 0'
            }}>Total Transactions</p>
            <p style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#111827',
              margin: '0'
            }}>{totalTransactions}</p>
          </div>
        </div>

        {/* Completed Transactions */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: '#dcfce7',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span className="material-icons" style={{ fontSize: '24px', color: '#16a34a' }}>check_circle</span>
          </div>
          <div>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: '0 0 4px 0'
            }}>Completed</p>
            <p style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#111827',
              margin: '0'
            }}>{completedTransactions}</p>
          </div>
        </div>

        {/* Pending Transactions */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: '#fef3c7',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span className="material-icons" style={{ fontSize: '24px', color: '#f59e0b' }}>schedule</span>
          </div>
          <div>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: '0 0 4px 0'
            }}>Pending</p>
            <p style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#111827',
              margin: '0'
            }}>{pendingTransactions}</p>
          </div>
        </div>
      </div>

      {/* Enhanced Transactions Table */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        border: '1px solid #e5e7eb',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden'
      }}>
        {/* Table Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: '#111827',
              margin: '0 0 4px 0'
            }}>Transaction History</h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: '0'
            }}>Monitor all fuel transactions and payments</p>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '12px',
            color: '#6b7280',
            backgroundColor: '#f9fafb',
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid #e5e7eb'
          }}>
            <span className="material-icons" style={{ fontSize: '14px' }}>receipt_long</span>
            <span>{currentTransactions.length} of {transactions.length} transactions</span>
          </div>
        </div>

        {/* Modern Table */}
        <div style={{
          width: '100%',
          maxWidth: '100%',
          overflowX: 'auto',
          overflowY: 'hidden',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '900px'
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#f9fafb',
                borderBottom: '2px solid #e5e7eb'
              }}>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Transaction</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Customer</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Pump Details</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'right',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Amount</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Payment</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Status</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Date & Time</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb'
                }}>Actions</th>
              </tr>
            </thead>
            
            <tbody>
              {currentTransactions.map((transaction, index) => (
                <tr 
                  key={transaction._id}
                  style={{
                    borderBottom: '1px solid #e5e7eb',
                    transition: 'background-color 0.2s ease',
                    backgroundColor: 'white'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'white';
                  }}
                >
                  {/* Transaction ID */}
                  <td style={{
                    padding: '12px 16px',
                    fontSize: '14px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: '#e0e7ff',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: '0'
                      }}>
                        <span className="material-icons" style={{ fontSize: '18px', color: '#4f46e5' }}>receipt_long</span>
                      </div>
                      <div style={{ minWidth: '0' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: '#111827',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {transaction.transactionId?.substring(0, 12) || 'TXN-' + (index + 1).toString().padStart(4, '0')}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          fontFamily: 'monospace'
                        }}>
                          ID: {transaction._id?.substring(0, 8) || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Customer */}
                  <td style={{
                    padding: '12px 16px',
                    fontSize: '14px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: '#dcfce7',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: '0'
                      }}>
                        <span className="material-icons" style={{ fontSize: '18px', color: '#16a34a' }}>person</span>
                      </div>
                      <div style={{ minWidth: '0' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: '#111827',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {transaction.customer?.name || 'Unknown Customer'}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {transaction.customer?.email || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Pump Details */}
                  <td style={{
                    padding: '12px 16px',
                    fontSize: '14px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: transaction.fuelType === 'PETROL' ? '#fef3c7' : '#dbeafe',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: '0'
                      }}>
                        <span className="material-icons" style={{ 
                          fontSize: '18px', 
                          color: transaction.fuelType === 'PETROL' ? '#f59e0b' : '#3b82f6' 
                        }}>local_gas_station</span>
                      </div>
                      <div style={{ minWidth: '0' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: '#111827',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          Pump {transaction.pumpId || 'N/A'}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {transaction.fuelType || 'N/A'} • {transaction.quantity || '0'}L
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Amount */}
                  <td style={{
                    padding: '12px 16px',
                    fontSize: '14px',
                    textAlign: 'right'
                  }}>
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: '2px'
                    }}>
                      <span style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        color: '#111827'
                      }}>
                        ₹{transaction.totalAmount?.toLocaleString() || '0'}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#6b7280'
                      }}>
                        ₹{transaction.pricePerLiter || '0'}/L
                      </span>
                    </div>
                  </td>
                  
                  {/* Payment Method */}
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center'
                  }}>
                    <span style={{
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: getPaymentMethodBg(transaction.paymentMethod),
                      color: getPaymentMethodColor(transaction.paymentMethod),
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span className="material-icons" style={{ fontSize: '14px' }}>
                        {transaction.paymentMethod === 'CASH' ? 'payments' : 
                         transaction.paymentMethod === 'CARD' ? 'credit_card' :
                         transaction.paymentMethod === 'UPI' ? 'account_balance_wallet' : 'payment'}
                      </span>
                      {transaction.paymentMethod || 'N/A'}
                    </span>
                  </td>
                  
                  {/* Status */}
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center'
                  }}>
                    <span style={{
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: getStatusBg(transaction.status),
                      color: getStatusColor(transaction.status),
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span className="material-icons" style={{ fontSize: '14px' }}>
                        {transaction.status === 'COMPLETED' ? 'check_circle' :
                         transaction.status === 'PENDING' ? 'schedule' :
                         transaction.status === 'FAILED' ? 'error' : 'help'}
                      </span>
                      {transaction.status || 'PENDING'}
                    </span>
                  </td>
                  
                  {/* Date & Time */}
                  <td style={{
                    padding: '12px 16px',
                    fontSize: '14px'
                  }}>
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px'
                    }}>
                      <span style={{
                        fontSize: '14px',
                        color: '#111827',
                        fontWeight: '500'
                      }}>
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#6b7280'
                      }}>
                        {new Date(transaction.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </td>
                  
                  {/* Actions */}
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      justifyContent: 'center'
                    }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTransactionClick(transaction);
                        }}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#2563eb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#3b82f6';
                        }}
                      >
                        <span className="material-icons" style={{ fontSize: '14px' }}>visibility</span>
                        View
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {!showAllTransactions && totalPages > 1 && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid #e5e7eb'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{
                fontSize: '14px',
                color: '#6b7280'
              }}>Items per page:</span>
              <select
                value={transactionsPerPage}
                onChange={(e) => setTransactionsPerPage(Number(e.target.value))}
                style={{
                  padding: '4px 8px',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 12px',
                  backgroundColor: currentPage === 1 ? '#f3f4f6' : '#3b82f6',
                  color: currentPage === 1 ? '#9ca3af' : 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span className="material-icons" style={{ fontSize: '16px' }}>chevron_left</span>
                Previous
              </button>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      style={{
                        padding: '8px 12px',
                        backgroundColor: currentPage === pageNum ? '#1d4ed8' : '#f3f4f6',
                        color: currentPage === pageNum ? 'white' : '#374151',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: currentPage === pageNum ? '600' : '500'
                      }}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 12px',
                  backgroundColor: currentPage === totalPages ? '#f3f4f6' : '#3b82f6',
                  color: currentPage === totalPages ? '#9ca3af' : 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                Next
                <span className="material-icons" style={{ fontSize: '16px' }}>chevron_right</span>
              </button>
            </div>
          </div>
        )}

        {/* View All Toggle */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginTop: '16px'
        }}>
          <button
            onClick={handleViewAllTransactions}
            style={{
              padding: '8px 16px',
              backgroundColor: showAllTransactions ? '#dcfce7' : '#f3f4f6',
              color: showAllTransactions ? '#166534' : '#374151',
              borderRadius: '6px',
              border: `1px solid ${showAllTransactions ? '#bbf7d0' : '#d1d5db'}`,
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = showAllTransactions ? '#bbf7d0' : '#e5e7eb';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = showAllTransactions ? '#dcfce7' : '#f3f4f6';
            }}
          >
            <span className="material-icons" style={{ fontSize: '16px' }}>
              {showAllTransactions ? 'visibility_off' : 'visibility'}
            </span>
            {showAllTransactions ? 'Show Paginated' : `View All (${totalTransactions})`}
          </button>
          
          {!showAllTransactions && (
            <span style={{
              fontSize: '12px',
              color: '#6b7280'
            }}>
              Showing {startIndex + 1}-{Math.min(endIndex, totalTransactions)} of {totalTransactions} transactions
            </span>
          )}
        </div>
      </div>

      {/* Transaction Details Modal */}
      {showDetailsModal && selectedTransaction && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            width: '90%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px rgba(0, 0, 0, 0.15)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '20px'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: '#111827',
                margin: '0'
              }}>Transaction Details</h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#f3f4f6',
                  color: '#6b7280',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <span className="material-icons" style={{ fontSize: '18px' }}>close</span>
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '20px'
            }}>
              <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280' }}>Transaction ID</h4>
                <p style={{ margin: '0', fontSize: '16px', fontWeight: '500', color: '#111827' }}>
                  {selectedTransaction.transactionId || 'N/A'}
                </p>
              </div>
              <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280' }}>Amount</h4>
                <p style={{ margin: '0', fontSize: '16px', fontWeight: '500', color: '#111827' }}>
                  ₹{selectedTransaction.totalAmount?.toLocaleString() || '0'}
                </p>
              </div>
              <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280' }}>Status</h4>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '500',
                  backgroundColor: getStatusBg(selectedTransaction.status),
                  color: getStatusColor(selectedTransaction.status)
                }}>
                  {selectedTransaction.status || 'PENDING'}
                </span>
              </div>
              <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280' }}>Payment Method</h4>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '500',
                  backgroundColor: getPaymentMethodBg(selectedTransaction.paymentMethod),
                  color: getPaymentMethodColor(selectedTransaction.paymentMethod)
                }}>
                  {selectedTransaction.paymentMethod || 'N/A'}
                </span>
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '24px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => setShowDetailsModal(false)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#4b5563';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#6b7280';
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '20px',
          backgroundColor: notification.type === 'success' ? '#dcfce7' : notification.type === 'error' ? '#fecaca' : '#e0f2fe',
          color: notification.type === 'success' ? '#166534' : notification.type === 'error' ? '#991b1b' : '#0369a1',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span className="material-icons" style={{ fontSize: '20px' }}>
            {notification.type === 'success' ? 'check_circle' : notification.type === 'error' ? 'error' : 'info'}
          </span>
          <span>{notification.message}</span>
        </div>
      )}
    </div>
  );
}
