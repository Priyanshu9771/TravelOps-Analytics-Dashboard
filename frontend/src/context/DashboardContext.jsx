import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const DashboardContext = createContext();

const API_BASE_URL = "http://localhost:8000/api";

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
};

export const DashboardProvider = ({ children }) => {
  // Navigation State
  const [activeTab, setActiveTab] = useState("overview"); // overview, performance, bookings, revenue, health, reports

  // Filter States
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    agentId: "",
    destinationId: "",
    bookingType: "All",
    paymentStatus: "All",
    bookingStatus: "All"
  });

  // Metadata for filter dropdowns
  const [metaAgents, setMetaAgents] = useState([]);
  const [metaDestinations, setMetaDestinations] = useState([]);

  // Dashboard Data States
  const [overviewData, setOverviewData] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [bookingsData, setBookingsData] = useState([]);
  const [revenueData, setRevenueData] = useState(null);
  const [healthData, setHealthData] = useState(null);
  const [reportPreview, setReportPreview] = useState(null);
  const [reportInterval, setReportInterval] = useState("Monthly");

  // Loading & Error States
  const [loading, setLoading] = useState({
    overview: false,
    performance: false,
    bookings: false,
    revenue: false,
    health: false,
    meta: false,
    report: false
  });

  const [errors, setErrors] = useState({
    overview: null,
    performance: null,
    bookings: null,
    revenue: null,
    health: null,
    meta: null,
    report: null
  });

  // Reset all filters
  const resetFilters = useCallback(() => {
    setFilters({
      startDate: "",
      endDate: "",
      agentId: "",
      destinationId: "",
      bookingType: "All",
      paymentStatus: "All",
      bookingStatus: "All"
    });
  }, []);

  // Fetch Dropdown Metadata (Agents, Destinations)
  const fetchMetadata = useCallback(async () => {
    setLoading(prev => ({ ...prev, meta: true }));
    setErrors(prev => ({ ...prev, meta: null }));
    try {
      const [agentsRes, destsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/meta/agents`),
        fetch(`${API_BASE_URL}/meta/destinations`)
      ]);
      
      if (!agentsRes.ok || !destsRes.ok) throw new Error("Failed to fetch dropdown metadata");
      
      const agents = await agentsRes.json();
      const dests = await destsRes.json();
      
      setMetaAgents(agents);
      setMetaDestinations(dests);
    } catch (err) {
      setErrors(prev => ({ ...prev, meta: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, meta: false }));
    }
  }, []);

  // Fetch Overview Data
  const fetchOverview = useCallback(async () => {
    setLoading(prev => ({ ...prev, overview: true }));
    setErrors(prev => ({ ...prev, overview: null }));
    try {
      const res = await fetch(`${API_BASE_URL}/overview`);
      if (!res.ok) throw new Error("Failed to load dashboard overview data");
      const data = await res.json();
      setOverviewData(data);
    } catch (err) {
      setErrors(prev => ({ ...prev, overview: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, overview: false }));
    }
  }, []);

  // Fetch Agent Performance Data
  const fetchPerformance = useCallback(async () => {
    setLoading(prev => ({ ...prev, performance: true }));
    setErrors(prev => ({ ...prev, performance: null }));
    try {
      const res = await fetch(`${API_BASE_URL}/agents/performance`);
      if (!res.ok) throw new Error("Failed to load agent performance metrics");
      const data = await res.json();
      setPerformanceData(data);
    } catch (err) {
      setErrors(prev => ({ ...prev, performance: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, performance: false }));
    }
  }, []);

  // Fetch Bookings Data with filters
  const fetchBookings = useCallback(async () => {
    setLoading(prev => ({ ...prev, bookings: true }));
    setErrors(prev => ({ ...prev, bookings: null }));
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append("start_date", filters.startDate);
      if (filters.endDate) params.append("end_date", filters.endDate);
      if (filters.agentId) params.append("agent_id", filters.agentId);
      if (filters.destinationId) params.append("destination_id", filters.destinationId);
      if (filters.bookingType && filters.bookingType !== "All") params.append("booking_type", filters.bookingType);
      if (filters.paymentStatus && filters.paymentStatus !== "All") params.append("payment_status", filters.paymentStatus);
      if (filters.bookingStatus && filters.bookingStatus !== "All") params.append("booking_status", filters.bookingStatus);

      const res = await fetch(`${API_BASE_URL}/bookings?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load filtered bookings list");
      const data = await res.json();
      setBookingsData(data);
    } catch (err) {
      setErrors(prev => ({ ...prev, bookings: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, bookings: false }));
    }
  }, [filters]);

  // Fetch Revenue Analytics Data
  const fetchRevenue = useCallback(async () => {
    setLoading(prev => ({ ...prev, revenue: true }));
    setErrors(prev => ({ ...prev, revenue: null }));
    try {
      const res = await fetch(`${API_BASE_URL}/revenue/analytics`);
      if (!res.ok) throw new Error("Failed to load revenue trends");
      const data = await res.json();
      setRevenueData(data);
    } catch (err) {
      setErrors(prev => ({ ...prev, revenue: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, revenue: false }));
    }
  }, []);

  // Fetch Data Health Check Data
  const fetchHealth = useCallback(async () => {
    setLoading(prev => ({ ...prev, health: true }));
    setErrors(prev => ({ ...prev, health: null }));
    try {
      const res = await fetch(`${API_BASE_URL}/data-health`);
      if (!res.ok) throw new Error("Failed to load data health check metrics");
      const data = await res.json();
      setHealthData(data);
    } catch (err) {
      setErrors(prev => ({ ...prev, health: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, health: false }));
    }
  }, []);

  // Fetch Report Preview
  const fetchReportPreview = useCallback(async (interval = "Monthly") => {
    setLoading(prev => ({ ...prev, report: true }));
    setErrors(prev => ({ ...prev, report: null }));
    try {
      const res = await fetch(`${API_BASE_URL}/reports/preview?interval=${interval}`);
      if (!res.ok) throw new Error("Failed to generate report preview");
      const data = await res.json();
      setReportPreview(data);
    } catch (err) {
      setErrors(prev => ({ ...prev, report: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, report: false }));
    }
  }, []);

  // Download Report
  const downloadReportFile = useCallback((interval, format) => {
    window.open(`${API_BASE_URL}/reports/export?interval=${interval}&format=${format}`, '_blank');
  }, []);

  // Initialize metadata and initial tab data on mount
  useEffect(() => {
    fetchMetadata();
  }, [fetchMetadata]);

  // Reactive data loader when tabs change
  useEffect(() => {
    if (activeTab === "overview") fetchOverview();
    else if (activeTab === "performance") fetchPerformance();
    else if (activeTab === "bookings") fetchBookings();
    else if (activeTab === "revenue") fetchRevenue();
    else if (activeTab === "health") fetchHealth();
    else if (activeTab === "reports") fetchReportPreview(reportInterval);
  }, [activeTab, fetchOverview, fetchPerformance, fetchBookings, fetchRevenue, fetchHealth, fetchReportPreview, reportInterval]);

  // Utility to reload current tab
  const refreshTab = () => {
    if (activeTab === "overview") fetchOverview();
    else if (activeTab === "performance") fetchPerformance();
    else if (activeTab === "bookings") fetchBookings();
    else if (activeTab === "revenue") fetchRevenue();
    else if (activeTab === "health") fetchHealth();
    else if (activeTab === "reports") fetchReportPreview(reportInterval);
  };

  return (
    <DashboardContext.Provider value={{
      activeTab,
      setActiveTab,
      filters,
      setFilters,
      resetFilters,
      metaAgents,
      metaDestinations,
      overviewData,
      performanceData,
      bookingsData,
      revenueData,
      healthData,
      reportPreview,
      reportInterval,
      setReportInterval,
      loading,
      errors,
      refreshTab,
      downloadReportFile
    }}>
      {children}
    </DashboardContext.Provider>
  );
};
