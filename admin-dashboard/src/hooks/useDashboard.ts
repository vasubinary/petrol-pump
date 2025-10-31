import { useState, useEffect } from 'react';
import { DashboardStats } from '../types';
import { apiService } from '../services/api';

interface DateRange {
  startDate?: string;
  endDate?: string;
  timeRange?: '7d' | '30d' | '90d';
}

export function useDashboard(dateRange?: DateRange) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchStats = async (range?: DateRange) => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getDashboardStats(range);
      setStats(data);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats(dateRange);
  }, [dateRange?.startDate, dateRange?.endDate, dateRange?.timeRange]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchStats(dateRange);
    }, 30000);

    return () => clearInterval(interval);
  }, [dateRange]);

  const refreshStats = (range?: DateRange) => {
    fetchStats(range);
  };

  return {
    stats,
    loading,
    error,
    refreshStats,
    lastRefresh
  };
}
