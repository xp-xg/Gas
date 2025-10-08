import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab
} from '@mui/material';
import {
  Print,
  Person,
  Assessment,
  Star,
  TrendingUp,
  CalendarToday,
  Download
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import customerService from '../services/customer.service';
import customerAnalyticsService from '../services/customer-analytics.service';

const CustomerAnalyticsDashboard = () => {
  const navigate = useNavigate();
  const printRef = useRef();

  // State variables
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customerSummary, setCustomerSummary] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loyaltyRankings, setLoyaltyRankings] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [openPrintDialog, setOpenPrintDialog] = useState(false);

  // Load customers on component mount
  useEffect(() => {
    loadCustomers();
    loadLoyaltyRankings();
    loadTopCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await customerService.getAllCustomers();
      setCustomers(response.data);
    } catch (err) {
      setError('Failed to load customers');
      console.error('Error loading customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadLoyaltyRankings = async (start = startDate, end = endDate) => {
    try {
      setLoading(true);
      setError('');
      const response = await customerAnalyticsService.getCustomerLoyaltyRankings(start, end);
      setLoyaltyRankings(response.data);
    } catch (err) {
      console.error('Error loading loyalty rankings:', err);
      if (err.response && err.response.status === 403) {
        setError('Access denied. You may not have permission to view loyalty rankings.');
      } else {
        setError('Failed to load loyalty rankings. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadTopCustomers = async (lim = limit, start = startDate, end = endDate) => {
    try {
      setLoading(true);
      setError('');
      const response = await customerAnalyticsService.getTopCustomers(lim, start, end);
      setTopCustomers(response.data);
    } catch (err) {
      console.error('Error loading top customers:', err);
      if (err.response && err.response.status === 403) {
        setError('Access denied. You may not have permission to view top customers.');
      } else {
        setError('Failed to load top customers. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerChange = async (customerId) => {
    setSelectedCustomer(customerId);
    if (customerId) {
      try {
        setLoading(true);
        setError('');
        
        // Load customer summary
        const summaryResponse = await customerAnalyticsService.getCustomerSummary(customerId);
        setCustomerSummary(summaryResponse.data);
        
        // Load customer order history
        const ordersResponse = await customerAnalyticsService.getCustomerOrderHistory(
          customerId, 
          startDate, 
          endDate
        );
        setCustomerOrders(ordersResponse.data);
      } catch (err) {
        console.error('Error loading customer data:', err);
        if (err.response && err.response.status === 403) {
          setError('Access denied. You may not have permission to view this customer data.');
        } else if (err.response && err.response.status === 404) {
          setError('Customer not found.');
        } else {
          setError('Failed to load customer data. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDateFilterChange = () => {
    if (selectedCustomer) {
      handleCustomerChange(selectedCustomer);
    }
    loadLoyaltyRankings(startDate, endDate);
    loadTopCustomers(limit, startDate, endDate);
  };

  const handleResetFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setLimit(10);
    
    if (selectedCustomer) {
      handleCustomerChange(selectedCustomer);
    }
    loadLoyaltyRankings();
    loadTopCustomers(10);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'success.main';
      case 'ASSIGNED':
        return 'primary.main';
      case 'PENDING':
        return 'warning.main';
      case 'CANCELED':
        return 'error.main';
      default:
        return 'text.primary';
    }
  };

  const handlePrint = () => {
    setOpenPrintDialog(true);
  };

  const confirmPrint = () => {
    setOpenPrintDialog(false);
    window.print();
  };

  // Print-specific styles
  const printStyles = `
    @media print {
      body * {
        visibility: hidden;
      }
      .print-section, .print-section * {
        visibility: visible;
      }
      .print-section {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
      }
      .no-print {
        display: none !important;
      }
      .MuiPaper-root {
        box-shadow: none !important;
      }
    }
  `;

  return (
    <Container maxWidth="xl">
      <style>{printStyles}</style>
      
      <Box my={4}>
        <Box display="flex" justifyContent="space-between" alignItems="center" className="no-print">
          <Typography variant="h4" component="h1" gutterBottom>
            Customer Analytics Dashboard
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Print />}
            onClick={handlePrint}
          >
            Print Report
          </Button>
        </Box>

        {error && (
          <Alert severity="error" className="no-print" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Print Dialog */}
        <Dialog open={openPrintDialog} onClose={() => setOpenPrintDialog(false)} className="no-print">
          <DialogTitle>Print Report</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to print this customer analytics report?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenPrintDialog(false)}>Cancel</Button>
            <Button onClick={confirmPrint} variant="contained" color="primary">
              Print
            </Button>
          </DialogActions>
        </Dialog>

        {/* Filters Section */}
        <Paper elevation={3} sx={{ p: 3, mb: 3 }} className="no-print">
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Select Customer</InputLabel>
                <Select
                  value={selectedCustomer}
                  label="Select Customer"
                  onChange={(e) => handleCustomerChange(e.target.value)}
                >
                  <MenuItem value="">
                    <em>All Customers</em>
                  </MenuItem>
                  {customers.map((customer) => (
                    <MenuItem key={customer.id} value={customer.id}>
                      {customer.name} ({customer.email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} md={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="End Date"
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                label="Top Customers Limit"
                type="number"
                value={limit}
                onChange={(e) => setLimit(Math.max(1, parseInt(e.target.value) || 1))}
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleDateFilterChange}
                  disabled={loading}
                >
                  Apply Filters
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={handleResetFilters}
                >
                  Reset
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Loading Indicator */}
        {loading && (
          <Box display="flex" justifyContent="center" my={4}>
            <CircularProgress />
          </Box>
        )}

        {/* Tabs for different views */}
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          className="no-print"
          sx={{ mb: 3 }}
        >
          <Tab icon={<Assessment />} label="Customer Summary" />
          <Tab icon={<Star />} label="Loyalty Rankings" />
          <Tab icon={<TrendingUp />} label="Top Customers" />
        </Tabs>

        {/* Customer Summary Tab */}
        {activeTab === 0 && (
          <div className="print-section">
            {selectedCustomer && customerSummary ? (
              <>
                {/* Customer Info Card */}
                <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h5" gutterBottom>
                    Customer Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant="subtitle2" color="textSecondary">Name</Typography>
                      <Typography variant="body1">{customerSummary.customer.name}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant="subtitle2" color="textSecondary">Email</Typography>
                      <Typography variant="body1">{customerSummary.customer.email}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant="subtitle2" color="textSecondary">Phone</Typography>
                      <Typography variant="body1">{customerSummary.customer.phone}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant="subtitle2" color="textSecondary">Address</Typography>
                      <Typography variant="body1">{customerSummary.customer.address}</Typography>
                    </Grid>
                  </Grid>
                </Paper>

                {/* Stats Cards */}
                <Grid container spacing={3} sx={{ mb: 3 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Box display="flex" alignItems="center">
                          <Person sx={{ fontSize: 40, color: '#1976d2', mr: 2 }} />
                          <Box>
                            <Typography variant="h6" color="textSecondary">Total Orders</Typography>
                            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                              {customerSummary.totalOrders}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Box display="flex" alignItems="center">
                          <Assessment sx={{ fontSize: 40, color: '#4caf50', mr: 2 }} />
                          <Box>
                            <Typography variant="h6" color="textSecondary">Completed Orders</Typography>
                            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                              {customerSummary.completedOrders}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Box display="flex" alignItems="center">
                          <TrendingUp sx={{ fontSize: 40, color: '#ff9800', mr: 2 }} />
                          <Box>
                            <Typography variant="h6" color="textSecondary">50kg Cylinders</Typography>
                            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                              {customerSummary.total50kg}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Box display="flex" alignItems="center">
                          <TrendingUp sx={{ fontSize: 40, color: '#9c27b0', mr: 2 }} />
                          <Box>
                            <Typography variant="h6" color="textSecondary">13kg Cylinders</Typography>
                            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                              {customerSummary.total13kg}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                {/* Order History Table */}
                <Paper elevation={3} sx={{ p: 3 }}>
                  <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
                    Order History
                  </Typography>
                  
                  {customerOrders.length > 0 ? (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Order ID</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Cylinders</TableCell>
                            <TableCell>Delivery Notes</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {customerOrders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell>{order.id}</TableCell>
                              <TableCell>{formatDate(order.createdAt)}</TableCell>
                              <TableCell>
                                <Typography 
                                  color={getStatusColor(order.status)} 
                                  fontWeight="medium"
                                >
                                  {order.status}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                {order.cylinders && (
                                  <Box>
                                    {order.cylinders['50kg'] > 0 && (
                                      <Typography variant="body2">
                                        50kg: {order.cylinders['50kg']}
                                      </Typography>
                                    )}
                                    {order.cylinders['13kg'] > 0 && (
                                      <Typography variant="body2">
                                        13kg: {order.cylinders['13kg']}
                                      </Typography>
                                    )}
                                  </Box>
                                )}
                              </TableCell>
                              <TableCell>{order.deliveryNotes || 'N/A'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography color="textSecondary" align="center" sx={{ py: 4 }}>
                      No orders found for this customer.
                    </Typography>
                  )}
                </Paper>
              </>
            ) : (
              <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
                <Person sx={{ fontSize: 60, color: 'gray', mb: 2 }} />
                <Typography variant="h6" color="textSecondary">
                  Please select a customer to view analytics
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                  Use the dropdown above to select a customer and view their analytics data.
                </Typography>
              </Paper>
            )}
          </div>
        )}

        {/* Loyalty Rankings Tab */}
        {activeTab === 1 && (
          <div className="print-section">
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
                Customer Loyalty Rankings
              </Typography>
              
              {loyaltyRankings.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Rank</TableCell>
                        <TableCell>Customer Name</TableCell>
                        <TableCell>Orders Placed</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {loyaltyRankings.map((ranking, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Typography 
                              variant="h6" 
                              fontWeight="bold" 
                              color={index < 3 ? 'primary.main' : 'inherit'}
                            >
                              #{index + 1}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body1" fontWeight={index < 3 ? 'bold' : 'normal'}>
                              {ranking.customerName}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography 
                              variant="h6" 
                              fontWeight="medium" 
                              color={index < 3 ? 'success.main' : 'inherit'}
                            >
                              {ranking.orderCount}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography color="textSecondary" align="center" sx={{ py: 4 }}>
                  No loyalty data available.
                </Typography>
              )}
            </Paper>
          </div>
        )}

        {/* Top Customers Tab */}
        {activeTab === 2 && (
          <div className="print-section">
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
                Top {limit} Customers
              </Typography>
              
              {topCustomers.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Rank</TableCell>
                        <TableCell>Customer Name</TableCell>
                        <TableCell>Orders Placed</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topCustomers.map((customer, index) => (
                        <TableRow key={customer.id || index}>
                          <TableCell>
                            <Typography 
                              variant="h6" 
                              fontWeight="bold" 
                              color={index < 3 ? 'primary.main' : 'inherit'}
                            >
                              #{index + 1}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body1" fontWeight={index < 3 ? 'bold' : 'normal'}>
                              {customer.customerName || customer.name}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography 
                              variant="h6" 
                              fontWeight="medium" 
                              color={index < 3 ? 'success.main' : 'inherit'}
                            >
                              {customer.orderCount}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography color="textSecondary" align="center" sx={{ py: 4 }}>
                  No customer data available.
                </Typography>
              )}
            </Paper>
          </div>
        )}
      </Box>
    </Container>
  );
};

export default CustomerAnalyticsDashboard;