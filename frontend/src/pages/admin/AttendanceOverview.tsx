import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Calendar, UserCheck, TrendingUp, Eye, RefreshCw, Download,
  CheckCircle, XCircle, Search, Filter, ChevronLeft
} from 'lucide-react';
import { superAdminApiService } from '../../services/adminApi';
import { qrCodeAPI } from '../../services/eventFormApi';
import { exportToCSV } from '../../lib/utils';

const AttendanceOverview: React.FC = () => {
  const [allEventsAttendance, setAllEventsAttendance] = useState<any[]>([]);
  const [loadingAllAttendance, setLoadingAllAttendance] = useState(false);
  const [selectedEventForAttendance, setSelectedEventForAttendance] = useState<any>(null);
  const [attendanceFilter, setAttendanceFilter] = useState<'all' | 'checked-in' | 'not-checked-in'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Load attendance data on component mount
  useEffect(() => {
    loadAllEventsAttendance();
  }, []);

  const loadAllEventsAttendance = async () => {
    try {
      setLoadingAllAttendance(true);
      const response = await superAdminApiService.getAllEvents();
      if (response.success && response.events) {
        // Load attendance data for each event
        const eventsWithAttendance = await Promise.all(
          response.events.map(async (event: any) => {
            try {
              const attendanceResponse = await qrCodeAPI.getEventCheckIns(event.id);
              return {
                ...event,
                attendance: attendanceResponse.success ? attendanceResponse.statistics : null,
                checkIns: attendanceResponse.success ? attendanceResponse.checkIns : []
              };
            } catch (error) {
              console.error(`Error loading attendance for event ${event.id}:`, error);
              return {
                ...event,
                attendance: null,
                checkIns: []
              };
            }
          })
        );
        setAllEventsAttendance(eventsWithAttendance);
      }
    } catch (error) {
      console.error('Error loading all events attendance:', error);
    } finally {
      setLoadingAllAttendance(false);
    }
  };

  const handleViewEventAttendance = async (event: any) => {
    setSelectedEventForAttendance(event);
    setAttendanceFilter('all');
  };

  const handleCloseEventAttendanceModal = () => {
    setSelectedEventForAttendance(null);
    setAttendanceFilter('all');
  };

  // Filter check-ins based on selected filter
  const filteredCheckIns = selectedEventForAttendance?.checkIns?.filter((checkIn: any) => {
    if (attendanceFilter === 'checked-in') {
      return checkIn.checkedInAt;
    } else if (attendanceFilter === 'not-checked-in') {
      return !checkIn.checkedInAt;
    }
    return true;
  }) || [];

  // Filter events based on search term
  const filteredEvents = allEventsAttendance.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate statistics
  const totalEvents = allEventsAttendance.length;
  const totalCheckIns = allEventsAttendance.reduce((total, event) => total + (event.attendance?.total_check_ins || 0), 0);
  const totalRegistrations = allEventsAttendance.reduce((total, event) => total + (event.attendance?.total_registrations || 0), 0);
  const avgAttendance = totalEvents > 0 
    ? Math.round(allEventsAttendance.reduce((total, event) => {
        const percentage = event.attendance?.check_in_percentage || 0;
        return total + percentage;
      }, 0) / totalEvents)
    : 0;

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-white/5 border-b border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Calendar className="h-6 w-6 text-yellow-400" />
                Event Attendance Overview
              </h1>
              <p className="text-gray-300">
                Monitor attendance across all events in the DEVS Society portal
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Last updated</p>
            <p className="text-sm text-white">{new Date().toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-600/20 to-blue-800/20 border border-blue-500/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm font-medium">Total Events</p>
                <p className="text-3xl font-bold text-white">{totalEvents}</p>
                <p className="text-xs text-blue-200 mt-1">With attendance data</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-green-600/20 to-green-800/20 border border-green-500/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm font-medium">Total Check-ins</p>
                <p className="text-3xl font-bold text-white">{totalCheckIns}</p>
                <p className="text-xs text-green-200 mt-1">Across all events</p>
              </div>
              <UserCheck className="w-8 h-8 text-green-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-purple-600/20 to-purple-800/20 border border-purple-500/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Total Registrations</p>
                <p className="text-3xl font-bold text-white">{totalRegistrations}</p>
                <p className="text-xs text-purple-200 mt-1">Confirmed registrations</p>
              </div>
              <Users className="w-8 h-8 text-purple-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-orange-600/20 to-orange-800/20 border border-orange-500/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-300 text-sm font-medium">Avg. Attendance</p>
                <p className="text-3xl font-bold text-white">{avgAttendance}%</p>
                <p className="text-xs text-orange-200 mt-1">Average rate</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-400" />
            </div>
          </motion.div>
        </div>

        {/* Search and Controls */}
        <div className="bg-white/5 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Event Attendance Details</h3>
            <div className="flex items-center gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white/10 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              {/* Refresh Button */}
              <button
                onClick={loadAllEventsAttendance}
                disabled={loadingAllAttendance}
                className="px-3 py-2 bg-cyan-600/20 text-cyan-300 rounded-lg hover:bg-cyan-600/30 transition-colors text-sm flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${loadingAllAttendance ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {loadingAllAttendance ? (
            <div className="text-center py-12">
              <div className="text-cyan-200">Loading attendance data...</div>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400">
                {searchTerm ? 'No events found matching your search.' : 'No events with attendance data found.'}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="text-left text-cyan-300 border-b border-gray-700">
                    <th className="py-3 px-4">Event</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Registrations</th>
                    <th className="py-3 px-4">Check-ins</th>
                    <th className="py-3 px-4">Attendance %</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event, index) => (
                    <motion.tr
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="border-b border-gray-700/50 hover:bg-white/5 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div>
                          <div className="font-medium text-white">{event.title}</div>
                          <div className="text-sm text-gray-400">{event.location}</div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-300">
                        {new Date(event.date).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-center">
                          <div className="text-white font-medium">{event.attendance?.total_registrations || 0}</div>
                          <div className="text-xs text-gray-400">registered</div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-center">
                          <div className="text-green-400 font-medium">{event.attendance?.total_check_ins || 0}</div>
                          <div className="text-xs text-gray-400">checked in</div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-center">
                          <div className={`font-medium ${
                            (event.attendance?.check_in_percentage || 0) >= 80 ? 'text-green-400' :
                            (event.attendance?.check_in_percentage || 0) >= 60 ? 'text-yellow-400' :
                            'text-red-400'
                          }`}>
                            {event.attendance?.check_in_percentage || 0}%
                          </div>
                          <div className="text-xs text-gray-400">attendance</div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleViewEventAttendance(event)}
                          className="px-3 py-1.5 bg-cyan-600/20 text-cyan-300 rounded-lg hover:bg-cyan-600/30 transition-colors text-sm flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Event Attendance Modal */}
      {selectedEventForAttendance && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black border border-gray-700 rounded-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Attendance Details: {selectedEventForAttendance.title}
                </h3>
                <p className="text-gray-400 text-sm">
                  {new Date(selectedEventForAttendance.date).toLocaleDateString()} • {selectedEventForAttendance.location}
                </p>
              </div>
              <button
                onClick={handleCloseEventAttendanceModal}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Event Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white/5 border border-gray-700 rounded-lg p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{selectedEventForAttendance.attendance?.total_registrations || 0}</div>
                  <div className="text-sm text-gray-400">Total Registrations</div>
                </div>
              </div>
              <div className="bg-white/5 border border-gray-700 rounded-lg p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{selectedEventForAttendance.attendance?.total_check_ins || 0}</div>
                  <div className="text-sm text-gray-400">Check-ins</div>
                </div>
              </div>
              <div className="bg-white/5 border border-gray-700 rounded-lg p-4">
                <div className="text-center">
                  <div className={`text-2xl font-bold ${
                    (selectedEventForAttendance.attendance?.check_in_percentage || 0) >= 80 ? 'text-green-400' :
                    (selectedEventForAttendance.attendance?.check_in_percentage || 0) >= 60 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {selectedEventForAttendance.attendance?.check_in_percentage || 0}%
                  </div>
                  <div className="text-sm text-gray-400">Attendance Rate</div>
                </div>
              </div>
            </div>

            {/* Filter Controls */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-gray-300 text-sm">Filter:</span>
                <select
                  value={attendanceFilter}
                  onChange={(e) => setAttendanceFilter(e.target.value as 'all' | 'checked-in' | 'not-checked-in')}
                  className="px-3 py-1.5 bg-white/10 border border-gray-600 rounded-lg text-white text-sm focus:border-cyan-500 focus:outline-none"
                >
                  <option value="all">All ({selectedEventForAttendance.checkIns?.length || 0})</option>
                  <option value="checked-in">
                    Checked In ({selectedEventForAttendance.checkIns?.filter((c: any) => c.checkedInAt).length || 0})
                  </option>
                  <option value="not-checked-in">
                    Not Checked In ({selectedEventForAttendance.checkIns?.filter((c: any) => !c.checkedInAt).length || 0})
                  </option>
                </select>
              </div>
            </div>

            {/* Check-ins Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="text-left text-cyan-300 border-b border-gray-700">
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Member ID</th>
                    <th className="py-3 px-4">College</th>
                    <th className="py-3 px-4">Check-in Time</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCheckIns.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-gray-400">
                        No registrations found for the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredCheckIns.map((checkIn: any, index: number) => (
                      <tr key={checkIn.id || index} className="border-b border-gray-700/50 hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4 text-gray-300">{index + 1}</td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-white">{checkIn.users?.full_name || 'N/A'}</div>
                        </td>
                        <td className="py-3 px-4 text-gray-300">{checkIn.users?.email || 'N/A'}</td>
                        <td className="py-3 px-4 text-gray-300">{checkIn.users?.member_id || 'N/A'}</td>
                        <td className="py-3 px-4 text-gray-300">{checkIn.users?.college || 'N/A'}</td>
                        <td className="py-3 px-4 text-gray-300">
                          {checkIn.checkedInAt ? new Date(checkIn.checkedInAt).toLocaleString() : 'Not checked in'}
                        </td>
                        <td className="py-3 px-4 text-gray-300">{checkIn.check_in_method || 'QR Code'}</td>
                        <td className="py-3 px-4">
                          {checkIn.checkedInAt ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-300 rounded-full text-xs">
                              <CheckCircle className="w-3 h-3" />
                              Checked In
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-300 rounded-full text-xs">
                              <XCircle className="w-3 h-3" />
                              Not Checked In
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Export Button */}
            <div className="flex justify-end mt-6 pt-4 border-t border-gray-700">
              <button
                onClick={() => {
                  const csvData = filteredCheckIns.map((checkIn: any, index: number) => ({
                    'S.No': index + 1,
                    'Name': checkIn.users?.full_name || 'N/A',
                    'Email': checkIn.users?.email || 'N/A',
                    'Member ID': checkIn.users?.member_id || 'N/A',
                    'College': checkIn.users?.college || 'N/A',
                    'Check-in Time': checkIn.checkedInAt ? new Date(checkIn.checkedInAt).toLocaleString() : 'Not checked in',
                    'Method': checkIn.check_in_method || 'QR Code',
                    'Status': checkIn.checkedInAt ? 'Checked In' : 'Not Checked In'
                  }));
                  exportToCSV(csvData, `attendance_${selectedEventForAttendance.title}_${new Date().toISOString().split('T')[0]}`);
                }}
                className="px-4 py-2 bg-cyan-600/20 text-cyan-300 rounded-lg hover:bg-cyan-600/30 transition-colors text-sm flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export to CSV
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AttendanceOverview; 