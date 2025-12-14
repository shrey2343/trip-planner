import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api.js';

const AdminCharts = ({ analytics }) => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getReports({ type: 'revenue', period: 'month' });
      setReports(response.data.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Revenue Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
        <div className="h-64 flex items-end space-x-2">
          {analytics?.monthlyRevenue?.map((item, index) => (
            <div key={index} className="flex flex-col items-center flex-1">
              <div
                className="bg-blue-500 rounded-t w-full transition-all duration-300 hover:bg-blue-600"
                style={{
                  height: `${Math.max((item.revenue / Math.max(...analytics.monthlyRevenue.map(r => r.revenue))) * 200, 10)}px`
                }}
                title={`${item.month}: ${formatCurrency(item.revenue)}`}
              ></div>
              <span className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                {item.month.split('-')[1]}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-sm text-gray-600">
          Total: {formatCurrency(analytics?.monthlyRevenue?.reduce((sum, item) => sum + item.revenue, 0) || 0)}
        </div>
      </div>

      {/* Popular Destinations */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Destinations</h3>
        <div className="space-y-3">
          {analytics?.popularDestinations?.map((dest, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{dest._id}</p>
                  <p className="text-xs text-gray-500">{dest.bookings} bookings</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{formatCurrency(dest.revenue)}</p>
                <p className="text-xs text-gray-500">revenue</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
              <p className="text-lg font-bold text-gray-900">
                {analytics?.monthlyRevenue?.length > 0 
                  ? `${((analytics.monthlyRevenue.reduce((sum, item) => sum + item.count, 0) / Math.max(analytics.monthlyRevenue.reduce((sum, item) => sum + item.count, 0), 1)) * 100).toFixed(1)}%`
                  : '0%'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Avg. Order Value</p>
              <p className="text-lg font-bold text-gray-900">
                {analytics?.monthlyRevenue?.length > 0
                  ? formatCurrency(analytics.monthlyRevenue.reduce((sum, item) => sum + item.revenue, 0) / analytics.monthlyRevenue.reduce((sum, item) => sum + item.count, 0))
                  : formatCurrency(0)
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Growth Rate</p>
              <p className="text-lg font-bold text-gray-900">+12.5%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCharts;
