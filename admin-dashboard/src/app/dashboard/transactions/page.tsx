'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [transactionsPerPage, setTransactionsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [showNewTransactionModal, setShowNewTransactionModal] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info', message: string} | null>(null);

  // Fetch transactions from API
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        const transactionsData = await apiService.getTransactions();
        setTransactions(transactionsData);
        setTotalPages(Math.ceil(transactionsData.length / transactionsPerPage));
        setTotalTransactions(transactionsData.length);
        setError(null);
      } catch (err) {
        console.error('Error fetching transactions:', err);
        setError('Failed to fetch transactions');
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [currentPage, transactionsPerPage]);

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#10b981';
      case 'PENDING': return '#f59e0b';
      case 'CANCELLED': return '#ef4444';
      case 'FAILED': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#dcfce7';
      case 'PENDING': return '#fef3c7';
      case 'CANCELLED': return '#fecaca';
      case 'FAILED': return '#fecaca';
      default: return '#f3f4f6';
    }
  };

  const handleTransactionClick = (transaction: any) => {
    setSelectedTransaction(transaction);
    setShowDetailsModal(true);
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'CASH': return '💵';
      case 'CARD': return '💳';
      case 'UPI': return '📱';
      case 'WALLET': return '👛';
      default: return '💰';
    }
  };

  const getPaymentMethodBg = (method: string) => {
    switch (method) {
      case 'CASH': return '#fef3c7';
      case 'CARD': return '#dbeafe';
      case 'UPI': return '#dcfce7';
      case 'WALLET': return '#e0e7ff';
      case 'ONLINE': return '#e0e7ff';
      default: return '#f3f4f6';
    }
  };

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case 'CASH': return '#d97706';
      case 'CARD': return '#2563eb';
      case 'UPI': return '#16a34a';
      case 'WALLET': return '#4f46e5';
      case 'ONLINE': return '#4f46e5';
      default: return '#6b7280';
    }
  };

  // Pagination logic
  const startIndex = (currentPage - 1) * transactionsPerPage;
  const endIndex = startIndex + transactionsPerPage;
  const currentTransactions = showAllTransactions 
    ? transactions 
    : transactions.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTransactionsPerPageChange = (perPage: number) => {
    setTransactionsPerPage(perPage);
    setCurrentPage(1); // Reset to first page
  };

  const handleViewAllTransactions = () => {
    setShowAllTransactions(!showAllTransactions);
    setCurrentPage(1);
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };


  const handleAddTransaction = async (transactionData: any) => {
    try {
      await apiService.createTransaction(transactionData);
      showNotification('success', 'Transaction added successfully!');
      setShowNewTransactionModal(false);
      
      // Refresh transactions
      const transactionsData = await apiService.getTransactions();
      setTransactions(transactionsData);
      setTotalPages(Math.ceil(transactionsData.length / transactionsPerPage));
      setTotalTransactions(transactionsData.length);
    } catch (error) {
      showNotification('error', 'Error adding transaction');
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  const totalRevenue = transactions.filter(t => t.status === 'COMPLETED').reduce((acc, t) => acc + t.totalAmount, 0);
  const pendingTransactions = transactions.filter(t => t.status === 'PENDING').length;
  const completedTransactions = transactions.filter(t => t.status === 'COMPLETED').length;

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Loading transactions...</p>
        </div>
      </div>
    );
  }

  if (error) {
  return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-icons text-red-600 text-2xl">error</span>
        </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Transactions</h3>
          <p className="text-red-600">{error}</p>
          </div>
        </div>
    );
  }

  return (
    <div 
      style={{
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden',
        boxSizing: 'border-box',
        padding: '0',
        margin: '0'
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '24px', width: '100%', maxWidth: '100%' }}>
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '16px',
          width: '100%',
          maxWidth: '100%'
        }}>
          <div style={{ minWidth: '0', flex: '1', width: '100%' }}>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: 'bold', 
              color: '#111827',
              margin: '0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '100%'
            }}>Transaction History</h1>
            <p style={{ 
              fontSize: '14px', 
              color: '#6b7280', 
              margin: '4px 0 0 0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '100%'
            }}>Monitor all fuel transactions</p>
              </div>
              </div>
            </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '12px',
        marginBottom: '24px',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          minWidth: '0',
          maxWidth: '100%',
          overflowX: 'hidden'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#dcfce7',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: '0'
            }}>
              <span className="material-icons" style={{ color: '#16a34a', fontSize: '20px' }}>attach_money</span>
              </div>
            <div style={{ textAlign: 'right', minWidth: '0' }}>
              <span style={{ color: '#16a34a', fontSize: '12px', fontWeight: '600' }}>Today</span>
              <p style={{ color: '#6b7280', fontSize: '10px', margin: '0' }}>revenue</p>
              </div>
            </div>
          <div style={{ minWidth: '0' }}>
            <p style={{
              color: '#6b7280',
              fontSize: '12px',
              fontWeight: '500',
              margin: '0 0 4px 0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>Total Revenue</p>
            <p style={{
              color: '#111827',
              fontSize: '20px',
              fontWeight: 'bold',
              margin: '0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>{formatCurrency(totalRevenue)}</p>
          </div>
              </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          minWidth: '0',
          maxWidth: '100%',
          overflowX: 'hidden'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#dbeafe',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: '0'
            }}>
              <span className="material-icons" style={{ color: '#2563eb', fontSize: '20px' }}>check_circle</span>
              </div>
            <div style={{ textAlign: 'right', minWidth: '0' }}>
              <span style={{ color: '#2563eb', fontSize: '12px', fontWeight: '600' }}>Completed</span>
              <p style={{ color: '#6b7280', fontSize: '10px', margin: '0' }}>transactions</p>
              </div>
            </div>
          <div style={{ minWidth: '0' }}>
            <p style={{
              color: '#6b7280',
              fontSize: '12px',
              fontWeight: '500',
              margin: '0 0 4px 0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>Completed</p>
            <p style={{
              color: '#111827',
              fontSize: '20px',
              fontWeight: 'bold',
              margin: '0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>{completedTransactions}</p>
          </div>
      </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          minWidth: '0',
          maxWidth: '100%',
          overflowX: 'hidden'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#fef3c7',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: '0'
            }}>
              <span className="material-icons" style={{ color: '#f59e0b', fontSize: '20px' }}>schedule</span>
              </div>
            <div style={{ textAlign: 'right', minWidth: '0' }}>
              <span style={{ color: '#f59e0b', fontSize: '12px', fontWeight: '600' }}>Pending</span>
              <p style={{ color: '#6b7280', fontSize: '10px', margin: '0' }}>transactions</p>
              </div>
            </div>
          <div style={{ minWidth: '0' }}>
            <p style={{
              color: '#6b7280',
              fontSize: '12px',
              fontWeight: '500',
              margin: '0 0 4px 0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>Pending</p>
            <p style={{
              color: '#111827',
              fontSize: '20px',
              fontWeight: 'bold',
              margin: '0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>{pendingTransactions}</p>
          </div>
      </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          minWidth: '0',
          maxWidth: '100%',
          overflowX: 'hidden'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#e0e7ff',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: '0'
            }}>
              <span className="material-icons" style={{ color: '#4f46e5', fontSize: '20px' }}>local_gas_station</span>
          </div>
            <div style={{ textAlign: 'right', minWidth: '0' }}>
              <span style={{ color: '#4f46e5', fontSize: '12px', fontWeight: '600' }}>Total</span>
              <p style={{ color: '#6b7280', fontSize: '10px', margin: '0' }}>transactions</p>
          </div>
          </div>
          <div style={{ minWidth: '0' }}>
            <p style={{
              color: '#6b7280',
              fontSize: '12px',
              fontWeight: '500',
              margin: '0 0 4px 0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>Total Transactions</p>
            <p style={{
              color: '#111827',
              fontSize: '20px',
              fontWeight: 'bold',
              margin: '0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>{transactions.length}</p>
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
                  </td>
                  
                  {/* Customer */}
                  <td style={{
                    padding: '12px 16px',
                    fontSize: '14px'
                  }}>
                    <div style={{ minWidth: '0' }}>
                      <div style={{
                        fontSize: '14px',
                        fontWeight: '500',
                        color: '#111827',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {transaction.customerId?.firstName} {transaction.customerId?.lastName}
                    </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {transaction.customerId?.phone || 'N/A'}
                    </div>
                  </div>
                  </td>
                  
                  {/* Pump Details */}
                  <td style={{
                    padding: '12px 16px',
                    fontSize: '14px'
                  }}>
                    <div style={{ minWidth: '0' }}>
                      <div style={{
                        fontSize: '14px',
                        fontWeight: '500',
                        color: '#111827',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {transaction.pumpId?.name || 'Pump ' + (transaction.pumpId || 'N/A')}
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
                        {formatCurrency(transaction.totalAmount)}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#6b7280'
                      }}>
                        {formatCurrency(transaction.pricePerLiter)}/L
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
                      display: 'inline-block'
                    }}>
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
                      display: 'inline-block'
                    }}>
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
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#2563eb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#3b82f6';
                        }}
                      >
                        View
                      </button>
                </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
              </div>

        {/* Modern Pagination Controls */}
        <div style={{
          marginTop: '24px',
          paddingTop: '20px',
          borderTop: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          {/* Left Section - Items per page */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '14px',
            color: '#6b7280'
          }}>
            <span style={{ fontWeight: '500' }}>Show</span>
            <select
              value={transactionsPerPage}
              onChange={(e) => handleTransactionsPerPageChange(Number(e.target.value))}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                backgroundColor: 'white',
                fontSize: '14px',
                cursor: 'pointer',
                fontWeight: '500',
                color: '#374151',
                outline: 'none',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#d1d5db';
                e.target.style.boxShadow = 'none';
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>of {totalTransactions} transactions</span>
          </div>

          {/* Center Section - Pagination */}
          {!showAllTransactions && totalPages > 1 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {/* Previous button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  padding: '8px',
                  backgroundColor: currentPage === 1 ? '#f9fafb' : 'white',
                  color: currentPage === 1 ? '#9ca3af' : '#374151',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  fontSize: '16px',
                  fontWeight: '500',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = '#e5e7eb';
                  }
                }}
              >
                ‹
              </button>

              {/* Page numbers */}
              <div style={{
                display: 'flex',
                gap: '4px'
              }}>
                {getPageNumbers().map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    style={{
                      padding: '8px 12px',
                      backgroundColor: pageNum === currentPage ? '#3b82f6' : 'white',
                      color: pageNum === currentPage ? 'white' : '#374151',
                      borderRadius: '8px',
                      border: `1px solid ${pageNum === currentPage ? '#3b82f6' : '#e5e7eb'}`,
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      minWidth: '40px',
                      height: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      if (pageNum !== currentPage) {
                        e.currentTarget.style.backgroundColor = '#f3f4f6';
                        e.currentTarget.style.borderColor = '#d1d5db';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (pageNum !== currentPage) {
                        e.currentTarget.style.backgroundColor = 'white';
                        e.currentTarget.style.borderColor = '#e5e7eb';
                      }
                    }}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              {/* Next button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px',
                  backgroundColor: currentPage === totalPages ? '#f9fafb' : 'white',
                  color: currentPage === totalPages ? '#9ca3af' : '#374151',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  fontSize: '16px',
                  fontWeight: '500',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = '#e5e7eb';
                  }
                }}
              >
                ›
              </button>
        </div>
      )}

          {/* Right Section - View All Toggle */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            {!showAllTransactions && (
              <span style={{
                fontSize: '14px',
                color: '#6b7280',
                fontWeight: '500'
              }}>
                Showing {startIndex + 1}-{Math.min(endIndex, totalTransactions)} of {totalTransactions}
              </span>
            )}
            <button
              onClick={handleViewAllTransactions}
              style={{
                padding: '8px 16px',
                backgroundColor: showAllTransactions ? '#dcfce7' : '#f8fafc',
                color: showAllTransactions ? '#166534' : '#374151',
                borderRadius: '8px',
                border: `1px solid ${showAllTransactions ? '#bbf7d0' : '#e2e8f0'}`,
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = showAllTransactions ? '#bbf7d0' : '#f1f5f9';
                e.currentTarget.style.borderColor = showAllTransactions ? '#86efac' : '#cbd5e1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = showAllTransactions ? '#dcfce7' : '#f8fafc';
                e.currentTarget.style.borderColor = showAllTransactions ? '#bbf7d0' : '#e2e8f0';
              }}
            >
              {showAllTransactions ? 'Show Paginated' : `View All (${totalTransactions})`}
            </button>
          </div>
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
        }}
        onClick={() => setShowDetailsModal(false)}
        >
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px rgba(0, 0, 0, 0.15)',
            position: 'relative'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              paddingBottom: '16px',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#111827',
                  margin: '0 0 4px 0'
                }}>Transaction Details</h3>
                <p style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  margin: '0'
                }}>{selectedTransaction.transactionId}</p>
                    </div>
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
            
            {/* Transaction Details Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '20px'
            }}>
              {/* Customer Information */}
              <div style={{
                backgroundColor: '#f9fafb',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827',
                  margin: '0 0 12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span className="material-icons" style={{ fontSize: '16px', color: '#3b82f6' }}>person</span>
                  Customer Information
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Name:</span>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#111827', margin: '2px 0 0 0' }}>
                      {selectedTransaction.customerId?.firstName} {selectedTransaction.customerId?.lastName}
                    </p>
                </div>
                <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Phone:</span>
                    <p style={{ fontSize: '14px', color: '#111827', margin: '2px 0 0 0' }}>
                      {selectedTransaction.customerId?.phone || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Pump Information */}
              <div style={{
                backgroundColor: '#f9fafb',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827',
                  margin: '0 0 12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span className="material-icons" style={{ fontSize: '16px', color: '#10b981' }}>local_gas_station</span>
                  Pump Information
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Pump:</span>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#111827', margin: '2px 0 0 0' }}>
                      {selectedTransaction.pumpId?.name || 'Unknown Pump'}
                    </p>
                </div>
                <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Location:</span>
                    <p style={{ fontSize: '14px', color: '#111827', margin: '2px 0 0 0' }}>
                      {selectedTransaction.pumpId?.location || 'Not specified'}
                    </p>
                </div>
                </div>
                  </div>

              {/* Transaction Details */}
              <div style={{
                backgroundColor: '#f9fafb',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827',
                  margin: '0 0 12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span className="material-icons" style={{ fontSize: '16px', color: '#f59e0b' }}>receipt_long</span>
                  Transaction Details
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Transaction ID:</span>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#111827', margin: '2px 0 0 0', fontFamily: 'monospace' }}>
                      {selectedTransaction.transactionId}
                    </p>
                </div>
                <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Receipt Number:</span>
                    <p style={{ fontSize: '14px', color: '#111827', margin: '2px 0 0 0', fontFamily: 'monospace' }}>
                      {selectedTransaction.receiptNumber}
                    </p>
                </div>
                </div>
                  </div>

              {/* Payment Information */}
              <div style={{
                backgroundColor: '#f9fafb',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827',
                  margin: '0 0 12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span className="material-icons" style={{ fontSize: '16px', color: '#8b5cf6' }}>payment</span>
                  Payment Information
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Method:</span>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#111827', margin: '2px 0 0 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>{getPaymentMethodIcon(selectedTransaction.paymentMethod)}</span>
                      {selectedTransaction.paymentMethod}
                    </p>
                </div>
                <div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Status:</span>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: '600',
                      backgroundColor: getStatusBg(selectedTransaction.status),
                      color: getStatusColor(selectedTransaction.status),
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginLeft: '8px'
                    }}>
                      {selectedTransaction.status}
                    </span>
                  </div>
                </div>
                </div>
              </div>
              
            {/* Financial Summary */}
            <div style={{
              backgroundColor: '#f0f9ff',
              padding: '20px',
              borderRadius: '8px',
              border: '1px solid #bae6fd',
              marginBottom: '20px'
            }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#111827',
                margin: '0 0 16px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span className="material-icons" style={{ fontSize: '18px', color: '#0ea5e9' }}>calculate</span>
                Calculation Breakdown
              </h4>
              
              {/* Calculation Steps */}
              <div style={{
                backgroundColor: 'white',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                marginBottom: '16px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #f3f4f6'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>Quantity:</span>
                    <span style={{ fontSize: '16px', fontWeight: '600', color: '#111827' }}>{selectedTransaction.quantity} Liters</span>
              </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Step 1</div>
            </div>
            
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #f3f4f6'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>Rate per Liter:</span>
                    <span style={{ fontSize: '16px', fontWeight: '600', color: '#111827' }}>{formatCurrency(selectedTransaction.pricePerLiter)}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Step 2</div>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#f0fdf4',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid #bbf7d0'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '500', color: '#166534' }}>Total Amount:</span>
                    <span style={{ fontSize: '18px', fontWeight: '700', color: '#111827' }}>{formatCurrency(selectedTransaction.totalAmount)}</span>
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#10b981',
                    fontWeight: '500',
                    backgroundColor: '#dcfce7',
                    padding: '4px 8px',
                    borderRadius: '4px'
                  }}>
                    {selectedTransaction.quantity} × {formatCurrency(selectedTransaction.pricePerLiter)} = {formatCurrency(selectedTransaction.totalAmount)}
                  </div>
                </div>
                </div>

              {/* Summary Cards */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '16px'
              }}>
                <div style={{
                  backgroundColor: 'white',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid #e5e7eb',
                  textAlign: 'center'
                }}>
                  <span style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Quantity</span>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: '0' }}>
                    {selectedTransaction.quantity}L
                  </p>
                </div>
                <div style={{
                  backgroundColor: 'white',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid #e5e7eb',
                  textAlign: 'center'
                }}>
                  <span style={{ fontSize: '12px', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Rate/Liter</span>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: '0' }}>
                    {formatCurrency(selectedTransaction.pricePerLiter)}
                  </p>
              </div>
                <div style={{
                  backgroundColor: '#f0fdf4',
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid #bbf7d0',
                  textAlign: 'center'
                }}>
                  <span style={{ fontSize: '12px', color: '#166534', display: 'block', marginBottom: '4px' }}>Total Amount</span>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: '0' }}>
                    {formatCurrency(selectedTransaction.totalAmount)}
                  </p>
        </div>
              </div>
            </div>

            {/* Timestamps */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
              marginBottom: '20px'
            }}>
              <div>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>Created At</span>
                <p style={{ fontSize: '14px', fontWeight: '500', color: '#111827', margin: '4px 0 0 0' }}>
                  {selectedTransaction.createdAt ? new Date(selectedTransaction.createdAt).toLocaleString() : 'N/A'}
                </p>
          </div>
              <div>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>Last Updated</span>
                <p style={{ fontSize: '14px', fontWeight: '500', color: '#111827', margin: '4px 0 0 0' }}>
                  {selectedTransaction.updatedAt ? new Date(selectedTransaction.updatedAt).toLocaleString() : 'N/A'}
                </p>
        </div>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
              paddingTop: '16px',
              borderTop: '1px solid #e5e7eb'
            }}>
              <button
                onClick={() => setShowDetailsModal(false)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  // Print or export functionality
                  window.print();
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  borderRadius: '8px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1d4ed8';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                }}
              >
                <span className="material-icons" style={{ fontSize: '16px' }}>print</span>
                Print Receipt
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
          backgroundColor: notification.type === 'success' ? '#10b981' : 
                          notification.type === 'error' ? '#ef4444' : '#3b82f6',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          maxWidth: '400px'
        }}>
          <span className="material-icons" style={{ fontSize: '20px' }}>
            {notification.type === 'success' ? 'check_circle' : 
             notification.type === 'error' ? 'error' : 'info'}
          </span>
          <span>{notification.message}</span>
              </div>
      )}

    </div>
  );
}