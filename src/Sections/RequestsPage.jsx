import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUserPlus, FiUserCheck, FiX, FiClock, FiMessageSquare, FiArrowLeft, FiRefreshCw, FiCheck, FiFilter } from 'react-icons/fi';
import { useUser } from '../contexts/UserContext';
import { requestsAPI } from '../utils/api';

const RequestsPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('received');

  // Fetch all requests (sent and received) for this user
  const fetchAllRequests = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('Fetching all requests...');
      
      // Get sent and received requests
      const sentReqs = await requestsAPI.getSent();
      const receivedReqs = await requestsAPI.getReceived();
      
      console.log('Sent requests:', sentReqs);
      console.log('Received requests:', receivedReqs);
      
      setSentRequests(sentReqs || []);
      setReceivedRequests(receivedReqs || []);
      setIsLoading(false);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setError('Failed to load requests: ' + err.message);
      setIsLoading(false);
    }
  };

  // Handle request approval
  const handleApproveRequest = async (requestId) => {
    try {
      setIsLoading(true);
      console.log('Approving request:', requestId);
      await requestsAPI.updateStatus(requestId, 'approved');
      // Refresh requests after approval
      await fetchAllRequests();
      setIsLoading(false);
    } catch (err) {
      console.error('Error approving request:', err);
      alert('Failed to approve request: ' + err.message);
      setIsLoading(false);
    }
  };

  // Handle request decline
  const handleDeclineRequest = async (requestId) => {
    try {
      setIsLoading(true);
      console.log('Declining request:', requestId);
      await requestsAPI.updateStatus(requestId, 'declined');
      // Refresh requests after declining
      await fetchAllRequests();
      setIsLoading(false);
    } catch (err) {
      console.error('Error declining request:', err);
      alert('Failed to decline request: ' + err.message);
      setIsLoading(false);
    }
  };

  // Filter requests based on status
  const getFilteredRequests = (requests) => {
    if (filterStatus === 'all') return requests;
    return requests.filter(req => req.status === filterStatus);
  };

  // Initial fetch of requests
  useEffect(() => {
    fetchAllRequests();
  }, []);

  // Render received requests count badge
  const pendingCount = receivedRequests.filter(req => req.status === 'pending').length;
  const sentCount = sentRequests.length;

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <button 
                onClick={() => navigate(-1)}
                className="mr-3 p-2 rounded-full hover:bg-gray-100"
                aria-label="Go back"
              >
                <FiArrowLeft className="text-gray-600" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Skill Exchange Requests</h1>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={fetchAllRequests}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <FiRefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </button>
              <button 
                onClick={() => navigate('/chat')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <FiMessageSquare className="mr-2 h-4 w-4" />
                Messages
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab('received')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'received'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Received
              {pendingCount > 0 && (
                <span className="ml-2 bg-red-100 text-red-800 text-xs font-semibold py-0.5 px-2 rounded-full">
                  {pendingCount} pending
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('sent')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'sent'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Sent
              <span className="ml-2 bg-gray-100 text-gray-800 text-xs font-semibold py-0.5 px-2 rounded-full">
                {sentCount}
              </span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">
              <FiFilter className="inline mr-1" />
              Filter:
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  filterStatus === 'all'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  filterStatus === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                <FiClock className="inline mr-1" />
                Pending
              </button>
              <button
                onClick={() => setFilterStatus('approved')}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  filterStatus === 'approved'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                <FiCheck className="inline mr-1" />
                Approved
              </button>
              <button
                onClick={() => setFilterStatus('declined')}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  filterStatus === 'declined'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                <FiX className="inline mr-1" />
                Declined
              </button>
            </div>
          </div>
        </div>

        {/* Content based on active tab */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600"></div>
            <p className="mt-2 text-sm text-gray-500">Loading requests...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-4 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <FiX className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error loading requests</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'received' ? (
          <div className="space-y-6">
            {/* Pending Received Requests */}
            {getFilteredRequests(receivedRequests).filter(req => req.status === 'pending').length > 0 && (filterStatus === 'all' || filterStatus === 'pending') && (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <div className="px-4 py-5 sm:px-6 bg-yellow-50">
                  <h3 className="text-lg leading-6 font-medium text-yellow-900">Pending Approval</h3>
                  <p className="mt-1 max-w-2xl text-sm text-yellow-600">
                    These requests require your action
                  </p>
                </div>
                <ul className="divide-y divide-gray-200">
                  {getFilteredRequests(receivedRequests)
                    .filter(req => req.status === 'pending')
                    .map(request => (
                      <li key={request._id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                        <div className="flex items-start">
                          <div className="flex-shrink-0">
                            <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center">
                              <FiUserPlus className="h-6 w-6 text-yellow-600" />
                            </div>
                          </div>
                          <div className="ml-4 flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="text-lg font-medium text-gray-900">
                                {request.senderId?.name || 'Unknown User'}
                              </h4>
                              <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                                Pending
                              </span>
                            </div>
                            <div className="mt-1">
                              <p className="text-sm text-gray-500">
                                Request sent on {formatDate(request.createdAt)}
                              </p>
                            </div>
                            <div className="mt-2">
                              <p className="text-sm font-medium text-gray-900">
                                Skill: {request.skillId?.offer || 'Skill Exchange'}
                              </p>
                              <p className="mt-1 text-sm text-gray-600">
                                {request.message}
                              </p>
                            </div>
                            <div className="mt-4 flex space-x-3">
                              <button
                                onClick={() => handleApproveRequest(request._id)}
                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                              >
                                <FiCheck className="mr-2 -ml-1 h-4 w-4" />
                                Approve
                              </button>
                              <button
                                onClick={() => handleDeclineRequest(request._id)}
                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                              >
                                <FiX className="mr-2 -ml-1 h-4 w-4" />
                                Decline
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            )}
            
            {/* Approved and Declined Received Requests */}
            {getFilteredRequests(receivedRequests).filter(req => req.status !== 'pending').length > 0 && (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <div className="px-4 py-5 sm:px-6 bg-gray-50">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Past Requests</h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Requests you've previously handled
                  </p>
                </div>
                <ul className="divide-y divide-gray-200">
                  {getFilteredRequests(receivedRequests)
                    .filter(req => req.status !== 'pending')
                    .map(request => (
                      <li key={request._id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                        <div className="flex items-start">
                          <div className="flex-shrink-0">
                            <div className={`h-12 w-12 rounded-full ${
                              request.status === 'approved' ? 'bg-green-100' : 'bg-red-100'
                            } flex items-center justify-center`}>
                              {request.status === 'approved' ? (
                                <FiUserCheck className="h-6 w-6 text-green-600" />
                              ) : (
                                <FiX className="h-6 w-6 text-red-600" />
                              )}
                            </div>
                          </div>
                          <div className="ml-4 flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="text-lg font-medium text-gray-900">
                                {request.senderId?.name || 'Unknown User'}
                              </h4>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                request.status === 'approved' 
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {request.status === 'approved' ? 'Approved' : 'Declined'}
                              </span>
                            </div>
                            <div className="mt-1">
                              <p className="text-sm text-gray-500">
                                Request sent on {formatDate(request.createdAt)}
                              </p>
                            </div>
                            <div className="mt-2">
                              <p className="text-sm font-medium text-gray-900">
                                Skill: {request.skillId?.offer || 'Skill Exchange'}
                              </p>
                              <p className="mt-1 text-sm text-gray-600">
                                {request.message}
                              </p>
                            </div>
                            {request.status === 'approved' && (
                              <div className="mt-4">
                                <button
                                  onClick={() => navigate(`/chat/${request.senderId._id || request.senderId}`)}
                                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                  <FiMessageSquare className="mr-2 -ml-1 h-4 w-4" />
                                  Message
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {getFilteredRequests(receivedRequests).length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <FiUserPlus className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No requests found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {filterStatus === 'all' 
                    ? "You don't have any received requests yet."
                    : `You don't have any ${filterStatus} requests.`}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Sent Requests */}
            {getFilteredRequests(sentRequests).length > 0 ? (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <div className="px-4 py-5 sm:px-6 bg-blue-50">
                  <h3 className="text-lg leading-6 font-medium text-blue-900">Sent Requests</h3>
                  <p className="mt-1 max-w-2xl text-sm text-blue-600">
                    Requests you've sent to other users
                  </p>
                </div>
                <ul className="divide-y divide-gray-200">
                  {getFilteredRequests(sentRequests).map(request => (
                    <li key={request._id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <div className={`h-12 w-12 rounded-full ${
                            request.status === 'approved'
                              ? 'bg-green-100'
                              : request.status === 'declined'
                                ? 'bg-red-100'
                                : 'bg-blue-100'
                          } flex items-center justify-center`}>
                            {request.status === 'approved' ? (
                              <FiUserCheck className="h-6 w-6 text-green-600" />
                            ) : request.status === 'declined' ? (
                              <FiX className="h-6 w-6 text-red-600" />
                            ) : (
                              <FiClock className="h-6 w-6 text-blue-600" />
                            )}
                          </div>
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-lg font-medium text-gray-900">
                              {request.receiverId?.name || 'Unknown User'}
                            </h4>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              request.status === 'approved'
                                ? 'bg-green-100 text-green-800'
                                : request.status === 'declined'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-blue-100 text-blue-800'
                            }`}>
                              {request.status === 'approved'
                                ? 'Approved'
                                : request.status === 'declined'
                                  ? 'Declined'
                                  : 'Pending'}
                            </span>
                          </div>
                          <div className="mt-1">
                            <p className="text-sm text-gray-500">
                              Sent on {formatDate(request.createdAt)}
                            </p>
                          </div>
                          <div className="mt-2">
                            <p className="text-sm font-medium text-gray-900">
                              Skill: {request.skillId?.offer || 'Skill Exchange'}
                            </p>
                            <p className="mt-1 text-sm text-gray-600">
                              {request.message}
                            </p>
                          </div>
                          {request.status === 'approved' && (
                            <div className="mt-4">
                              <button
                                onClick={() => navigate(`/chat/${request.receiverId._id || request.receiverId}`)}
                                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                              >
                                <FiMessageSquare className="mr-2 -ml-1 h-4 w-4" />
                                Message
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <FiUserPlus className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No requests found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {filterStatus === 'all' 
                    ? "You haven't sent any requests yet."
                    : `You don't have any ${filterStatus} sent requests.`}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestsPage; 