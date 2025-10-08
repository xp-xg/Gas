import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Grid,
  Alert,
  Stack,
  TablePagination,
  Card,
  CardContent
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import orderService from '../services/order.service';
import userService from '../services/user.service';
import customerService from '../services/customer.service';



import { Today, LocalShipping, Group, Summarize, PropaneTank } from '@mui/icons-material';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [deliveryUsers, setDeliveryUsers] = useState([]);
  const [customersList, setCustomersList] = useState([]);
  const [openCreateOrder, setOpenCreateOrder] = useState(false);
  const [openCreateDeliveryGuy, setOpenCreateDeliveryGuy] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    customerEmail: '',
    deliveryNotes: '',
    cylinders: {
      '50kg': 0,
      '13kg': 0
    },
    assignedTo: '',  // Added field for delivery guy assignment
    selectedCustomerId: '' // New field for selected customer ID
  });
  const [newDeliveryGuy, setNewDeliveryGuy] = useState({
    name: '',
    username: '',
    password: ''
  });
  const [newManager, setNewManager] = useState({
    name: '',
    username: '',
    password: ''
  });
  const [openCreateManager, setOpenCreateManager] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  // Date range state
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  
  // Edit order state
  const [openEditOrder, setOpenEditOrder] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  


  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Get all orders
      const ordersResponse = await orderService.getAllOrders();
      const ordersData = ordersResponse.data;

      // Sort orders by creation date in descending order (newest first)
      const sortedOrders = ordersData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Get all delivery guys
      const deliveryGuysResponse = await userService.getAllUsers();
      const allUsers = deliveryGuysResponse.data;
      // Filter to only delivery guys
      const deliveryGuysList = allUsers.filter(user => user.role === 'DELIVERY_GUY');

      // Get all customers
      const customersResponse = await customerService.getAllCustomers();
      const customersData = customersResponse.data;

      // Extract unique delivery users from orders 
      const uniqueDeliveryUsers = [];
      const userIds = new Set();

      sortedOrders.forEach(order => {
        if (order.assignedTo && !userIds.has(order.assignedTo.id)) {
          uniqueDeliveryUsers.push(order.assignedTo);
          userIds.add(order.assignedTo.id);
        }
      });

      setOrders(sortedOrders);
      setDeliveryUsers(deliveryGuysList); // Use all available delivery guys
      setCustomersList(customersData);
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignOrder = async (orderId, deliveryUserId) => {
    try {
      await orderService.assignOrder(orderId, deliveryUserId);

      // Refresh the data after successful assignment
      fetchData();

      setSuccess('Order assigned successfully');
    } catch (err) {
      setError('Failed to assign order');
      console.error('Error assigning order:', err);
    }
  };

  const handleCreateOrder = async () => {
    try {
      // Check if at least one cylinder type has a quantity > 0
      const has50kg = newOrder.cylinders['50kg'] > 0;
      const has13kg = newOrder.cylinders['13kg'] > 0;

      if (!has50kg && !has13kg) {
        setError('Please select at least one cylinder (50kg or 13kg)');
        return;
      }

      // Prepare the order data including cylinders
      const orderData = {
        customerName: newOrder.customerName,
        customerPhone: newOrder.customerPhone,
        customerAddress: newOrder.customerAddress,
        customerEmail: newOrder.customerEmail,
        deliveryNotes: newOrder.deliveryNotes,
        cylinders: newOrder.cylinders
      };

      await orderService.createOrder(orderData);

      // Refresh the data after successful creation
      fetchData();

      // If an assignment was selected, assign the order immediately after creation
      if (newOrder.assignedTo) {
        // Find the most recently created order
        const ordersResponse = await orderService.getAllOrders();
        const allOrders = ordersResponse.data;
        // Sort to ensure we get the latest order
        const sortedOrders = allOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const newOrderItem = sortedOrders[0]; // The most recent order after sorting

        if (newOrderItem) {
          await orderService.assignOrder(newOrderItem.id, parseInt(newOrder.assignedTo));
          // Refresh again to show the assignment
          fetchData();
        }
      }

      setOpenCreateOrder(false);
      setNewOrder({
        customerName: '',
        customerPhone: '',
        customerAddress: '',
        customerEmail: '',
        deliveryNotes: '',
        cylinders: {
          '50kg': 0,
          '13kg': 0
        },
              assignedTo: '',
              selectedCustomerId: ''
            });      setSuccess('Order created successfully');
    } catch (err) {
      setError('Failed to create order');
      console.error('Error creating order:', err);
    }
  };

  const handleCreateDeliveryGuy = async () => {
    try {
      // Create the user object with the required structure for the backend API
      const userData = {
        username: newDeliveryGuy.username,
        password: newDeliveryGuy.password,
        // The backend controller will set the role to DELIVERY_GUY automatically
      };

      await userService.createDeliveryUser(userData);

      // Refresh the delivery users after successful creation
      fetchData();

      setOpenCreateDeliveryGuy(false);
      setNewDeliveryGuy({
        name: '',
        username: '',
        password: ''
      });
      setSuccess('Delivery guy created successfully');
    } catch (err) {
      setError('Failed to create delivery guy');
      console.error('Error creating delivery guy:', err);
    }
  };

  const handleCreateManager = async () => {
    try {
      // Create the user object with the required structure for the backend API
      const userData = {
        username: newManager.username,
        password: newManager.password,
        fullName: newManager.name,
        role: 'MANAGER'
      };

      // Using admin-create endpoint which requires admin authorization
      await userService.createAdminUser(userData);

      // Refresh the data after successful creation
      fetchData();

      setOpenCreateManager(false);
      setNewManager({
        name: '',
        username: '',
        password: ''
      });
      setSuccess('Manager created successfully');
    } catch (err) {
      setError('Failed to create manager');
      console.error('Error creating manager:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewOrder(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCustomerSelectChange = (e) => {
    const customerId = e.target.value;
    const selectedCustomer = customersList.find(customer => customer.id === customerId);
    if (selectedCustomer) {
      setNewOrder(prev => ({
        ...prev,
        selectedCustomerId: customerId,
        customerName: selectedCustomer.name,
        customerPhone: selectedCustomer.phone,
        customerAddress: selectedCustomer.address,
        customerEmail: selectedCustomer.email
      }));
    } else {
      setNewOrder(prev => ({
        ...prev,
        selectedCustomerId: '',
        customerName: '',
        customerPhone: '',
        customerAddress: ''
      }));
    }
  };

  const handleCylinderChange = (type, value) => {
    // Ensure value is a non-negative number
    const numValue = Math.max(0, parseInt(value) || 0);
    setNewOrder(prev => ({
      ...prev,
      cylinders: {
        ...prev.cylinders,
        [type]: numValue
      }
    }));
  };

  const handleDeliveryGuyInputChange = (e) => {
    const { name, value } = e.target;
    setNewDeliveryGuy(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleManagerInputChange = (e) => {
    const { name, value } = e.target;
    setNewManager(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditOrder = (order) => {
    console.log('Edit order clicked', order);
    setEditingOrder({
      ...order,
      // Format cylinders to be compatible with the form
      cylinders: {
        '50kg': order.cylinders?.['50kg'] || 0,
        '13kg': order.cylinders?.['13kg'] || 0
      }
    });
    setOpenEditOrder(true);
  };

  const handleUpdateOrder = async () => {
    try {
      // Prepare the order data using the same structure as in createOrder
      const orderData = {
        customerName: editingOrder.customerName,
        customerPhone: editingOrder.customerPhone,
        customerAddress: editingOrder.customerAddress,
        deliveryNotes: editingOrder.deliveryNotes,
        cylinders: {
          '50kg': editingOrder.cylinders['50kg'],
          '13kg': editingOrder.cylinders['13kg']
        }
      };

      // Update the order details
      await orderService.updateOrder(editingOrder.id, orderData);
      
      // If the assigned user was changed, update the assignment
      const currentOrder = orders.find(order => order.id === editingOrder.id);
      const currentAssignedId = currentOrder?.assignedTo?.id;
      const newAssignedId = editingOrder.assignedTo?.id;
      
      if (currentAssignedId !== newAssignedId) {
        if (newAssignedId) {
          // Assign the order to the new delivery guy
          await orderService.assignOrder(editingOrder.id, newAssignedId);
        } else if (currentAssignedId && !newAssignedId) {
          // If unassigned, we might want a special endpoint to unassign
          // For now, I'll just update the order status from ASSIGNED back to PENDING if unassigned
          // Actually, the backend doesn't have an unassign endpoint, so we'll just update the details
        }
      }
      
      // Refresh the data after successful update
      fetchData();
      
      setOpenEditOrder(false);
      setSuccess('Order updated successfully');
    } catch (err) {
      setError('Failed to update order');
      console.error('Error updating order:', err);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    console.log('Delete order clicked', orderId);
    if (window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      try {
        await orderService.deleteOrder(orderId);
        
        // Refresh the data after successful deletion
        fetchData();
        
        setSuccess('Order deleted successfully');
      } catch (err) {
        setError('Failed to delete order');
        console.error('Error deleting order:', err);
      }
    }
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditingOrder(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditCylinderChange = (type, value) => {
    // Ensure value is a non-negative number
    const numValue = Math.max(0, parseInt(value) || 0);
    setEditingOrder(prev => ({
      ...prev,
      cylinders: {
        ...prev.cylinders,
        [type]: numValue
      }
    }));
  };
  


  return (
    <Container maxWidth="xl">
      <Box my={4}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Admin Dashboard
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {/* Summary Cards */}
        <Paper sx={{ p: 2, mb: 3, backgroundColor: '#f5f5f5' }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
            Summary
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 2, boxShadow: 3, '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' } }}>
                <Today sx={{ fontSize: 40, color: '#1976d2', mr: 2 }} />
                <Box>
                  <Typography variant="h6" color="textSecondary">Today's Orders</Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                    {orders.filter(order => new Date(order.createdAt).toDateString() === new Date().toDateString()).length}
                  </Typography>
                </Box>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 2, boxShadow: 3, '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' } }}>
                <Summarize sx={{ fontSize: 40, color: '#f57c00', mr: 2 }} />
                <Box>
                  <Typography variant="h6" color="textSecondary">Recent Deliveries</Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                    {orders.filter(order => {
                      const thirtyDaysAgo = new Date();
                      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                      return new Date(order.createdAt) >= thirtyDaysAgo && order.status === 'COMPLETED';
                    }).length}
                  </Typography>
                </Box>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 2, boxShadow: 3, '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' } }}>
                <PropaneTank sx={{ fontSize: 40, color: '#388e3c', mr: 2 }} />
                <Box>
                  <Typography variant="h6" color="textSecondary">Cylinder Summary</Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                    {orders.filter(order => order.status === 'COMPLETED').reduce((total, order) => total + (order.cylinders?.['50kg'] || 0) + (order.cylinders?.['13kg'] || 0), 0)}
                  </Typography>
                </Box>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 2, boxShadow: 3, '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' } }}>
                <LocalShipping sx={{ fontSize: 40, color: '#d32f2f', mr: 2 }} />
                <Box>
                  <Typography variant="h6" color="textSecondary">Delivery Guys</Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                    {deliveryUsers.length}
                  </Typography>
                </Box>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 2, boxShadow: 3, '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' } }}>
                <Group sx={{ fontSize: 40, color: '#7b1fa2', mr: 2 }} />
                <Box>
                  <Typography variant="h6" color="textSecondary">Customers</Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                    {customersList.length}
                  </Typography>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Paper>

        <Grid container spacing={2} alignItems="center" justifyContent="space-between" mb={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6">Order Management</Typography>
          </Grid>
          <Grid item xs={12} md={6} display="flex" justifyContent="flex-end" gap={1} flexWrap="wrap">
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={(newValue) => setStartDate(newValue)}
                slotProps={{ textField: { size: "small", sx: { minWidth: 140, mr: 1 } } }}
              />
              <DatePicker
                label="End Date"
                value={endDate}
                onChange={(newValue) => setEndDate(newValue)}
                slotProps={{ textField: { size: "small", sx: { minWidth: 140, mr: 1 } } }}
              />
            </LocalizationProvider>
            <TextField
              label="Search Orders"
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0); // Reset to first page when searching
              }}
              sx={{ minWidth: 200, mr: 1 }}
            />
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => {
                // Reset date filters
                setStartDate(null);
                setEndDate(null);
                setSearchTerm('');
                setPage(0);
              }}
            >
              Reset Filters
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => navigate('/delivery-guys')}
            >
              Manage Delivery Guys
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => setOpenCreateManager(true)}
            >
              Create Manager
            </Button>
            <Button
              variant="outlined"
              color="info"
              onClick={() => navigate('/customer-analytics')}
            >
              Customer Analytics
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setOpenCreateOrder(true)}
            >
              Create New Order
            </Button>
          </Grid>
        </Grid>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Cylinders</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Assignee</TableCell>
                <TableCell>Assign Order</TableCell>
                <TableCell>Edit/Delete</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(() => {
                // Filter orders based on search term and date range
                const filteredOrders = orders.filter(order => {
                  // Date range filtering
                  const orderDate = new Date(order.createdAt);
                  const isWithinDateRange =
                    (!startDate || orderDate >= startDate) &&
                    (!endDate || orderDate <= endDate);

                  // Text search filtering
                  const searchTermLower = searchTerm.toLowerCase();
                  const isTextMatch =
                    order.id.toString().includes(searchTermLower) ||
                    order.customerName.toLowerCase().includes(searchTermLower) ||
                    order.customerAddress.toLowerCase().includes(searchTermLower) ||
                    (order.assignedTo && order.assignedTo.username.toLowerCase().includes(searchTermLower)) ||
                    order.status.toLowerCase().includes(searchTermLower) ||
                    (order.status === 'PENDING' && 'pending'.includes(searchTermLower)) ||
                    (order.status === 'ASSIGNED' && ('assigned'.includes(searchTermLower) || 'in progress'.includes(searchTermLower))) ||
                    (order.status === 'COMPLETED' && ('completed'.includes(searchTermLower) || 'delivered'.includes(searchTermLower))) ||
                    (order.status === 'CANCELED' && 'canceled'.includes(searchTermLower));

                  return isWithinDateRange && isTextMatch;
                });

                // Sort the filtered orders by creation date in descending order (newest first)
                const sortedFilteredOrders = filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

                // Apply pagination to sorted and filtered orders
                const paginatedOrders = sortedFilteredOrders.slice(
                  page * rowsPerPage,
                  page * rowsPerPage + rowsPerPage
                );

                return paginatedOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>{order.id}</TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell>{order.customerAddress}</TableCell>
                    <TableCell>
                      {order.cylinders && (
                        <Box>
                          {order.cylinders['50kg'] > 0 && (
                            <Typography variant="body2">50kg: {order.cylinders['50kg']}</Typography>
                          )}
                          {order.cylinders['13kg'] > 0 && (
                            <Typography variant="body2">13kg: {order.cylinders['13kg']}</Typography>
                          )}
                          {(order.cylinders['50kg'] <= 0 && order.cylinders['13kg'] <= 0) && (
                            <Typography variant="body2" color="textSecondary">None</Typography>
                          )}
                        </Box>
                      )}
                    </TableCell>
                    <TableCell>
                    {order.status === 'PENDING' ? 'Pending' : 
                     order.status === 'ASSIGNED' ? 'Assigned' : 
                     order.status === 'COMPLETED' ? 'Completed' : 
                     order.status === 'CANCELED' ? 'Canceled' : 
                     order.status}
                  </TableCell>
                    <TableCell>{order.assignedTo?.username || 'Unassigned'}</TableCell>
                    <TableCell>
                      {order.status === 'PENDING' && deliveryUsers.length > 0 ? (
                        <FormControl fullWidth size="small">
                          <InputLabel>Assign to</InputLabel>
                          <Select
                            value=""
                            label="Assign to"
                            onChange={(e) => handleAssignOrder(order.id, parseInt(e.target.value))}
                          >
                            {deliveryUsers.map((user) => (
                              <MenuItem key={user.id} value={user.id}>
                                {user.username}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      ) : order.status !== 'PENDING' ? (
                        <Typography variant="body2" color="textSecondary">
                          {order.status === 'PENDING' ? 'Pending' : 
                       order.status === 'ASSIGNED' ? 'Assigned' : 
                       order.status === 'COMPLETED' ? 'Completed' : 
                       order.status === 'CANCELED' ? 'Canceled' : 
                       'In progress'}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="error">
                          No delivery guys available
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {order.status !== 'COMPLETED' ? (
                        <Box display="flex" gap={1}>
                          <Button
                            size="small"
                            variant="outlined"
                            color="primary"
                            onClick={() => handleEditOrder(order)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            onClick={() => handleDeleteOrder(order.id)}
                          >
                            Delete
                          </Button>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="textSecondary">
                          Completed
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ));
              })()}
            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[10]}
            component="div"
            count={(() => {
              const filteredCountOrders = orders.filter(order => {
                // Date range filtering
                const orderDate = new Date(order.createdAt);
                const isWithinDateRange =
                  (!startDate || orderDate >= startDate) &&
                  (!endDate || orderDate <= endDate);

                // Text search filtering
                const searchTermLower = searchTerm.toLowerCase();
                const isTextMatch =
                  order.id.toString().includes(searchTermLower) ||
                  order.customerName.toLowerCase().includes(searchTermLower) ||
                  order.customerAddress.toLowerCase().includes(searchTermLower) ||
                  (order.assignedTo && order.assignedTo.username.toLowerCase().includes(searchTermLower)) ||
                  order.status.toLowerCase().includes(searchTermLower) ||
                  (order.status === 'PENDING' && 'pending'.includes(searchTermLower)) ||
                  (order.status === 'ASSIGNED' && ('assigned'.includes(searchTermLower) || 'in progress'.includes(searchTermLower))) ||
                  (order.status === 'COMPLETED' && ('completed'.includes(searchTermLower) || 'delivered'.includes(searchTermLower))) ||
                  (order.status === 'CANCELED' && 'canceled'.includes(searchTermLower));

                return isWithinDateRange && isTextMatch;
              });
              return filteredCountOrders.length;
            })()}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
          />
        </TableContainer>

        {/* Create Order Dialog */}
        <Dialog open={openCreateOrder} onClose={() => setOpenCreateOrder(false)}>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogContent>
            <DialogContentText mb={2}>
              Enter the customer and order details below:
            </DialogContentText>

            <Stack spacing={2} mt={1}>
              <FormControl fullWidth margin="dense">
                <InputLabel>Select Customer</InputLabel>
                <Select
                  value={newOrder.selectedCustomerId}
                  label="Select Customer"
                  onChange={handleCustomerSelectChange}
                >
                  <MenuItem value="">
                    <em>Select an existing customer</em>
                  </MenuItem>
                  {customersList.map((customer) => (
                    <MenuItem key={customer.id} value={customer.id}>
                      {customer.name} ({customer.email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                autoFocus
                margin="dense"
                name="customerName"
                label="Customer Name"
                type="text"
                fullWidth
                variant="outlined"
                value={newOrder.customerName}
                onChange={handleInputChange}
              />

              <TextField
                margin="dense"
                name="customerPhone"
                label="Customer Phone"
                type="tel"
                fullWidth
                variant="outlined"
                value={newOrder.customerPhone}
                onChange={handleInputChange}
              />

              <TextField
                margin="dense"
                name="customerAddress"
                label="Customer Address"
                type="text"
                fullWidth
                variant="outlined"
                value={newOrder.customerAddress}
                onChange={handleInputChange}
              />

              <TextField
                margin="dense"
                name="customerEmail"
                label="Customer Email"
                type="email"
                fullWidth
                variant="outlined"
                value={newOrder.customerEmail}
                onChange={handleInputChange}
              />

              <TextField
                margin="dense"
                name="deliveryNotes"
                label="Delivery Notes"
                type="text"
                fullWidth
                variant="outlined"
                multiline
                rows={3}
                value={newOrder.deliveryNotes}
                onChange={handleInputChange}
              />

              <Typography variant="subtitle1" gutterBottom>
                Gas Cylinders:
              </Typography>

              <TextField
                margin="dense"
                name="cylinders.50kg"
                label="50kg Cylinders"
                type="number"
                fullWidth
                variant="outlined"
                value={newOrder.cylinders['50kg']}
                onChange={(e) => handleCylinderChange('50kg', e.target.value)}
                inputProps={{ min: 0 }}
              />

              <TextField
                margin="dense"
                name="cylinders.13kg"
                label="13kg Cylinders"
                type="number"
                fullWidth
                variant="outlined"
                value={newOrder.cylinders['13kg']}
                onChange={(e) => handleCylinderChange('13kg', e.target.value)}
                inputProps={{ min: 0 }}
              />

              <FormControl fullWidth margin="dense">
                <InputLabel>Assign To (Optional)</InputLabel>
                <Select
                  value={newOrder.assignedTo}
                  label="Assign To (Optional)"
                  onChange={(e) => setNewOrder(prev => ({ ...prev, assignedTo: e.target.value }))}
                >
                  <MenuItem value="">
                    <em>Not assigned</em>
                  </MenuItem>
                  {deliveryUsers.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.username}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCreateOrder(false)}>Cancel</Button>
            <Button
              onClick={handleCreateOrder}
              variant="contained"
              disabled={
                !newOrder.customerName ||
                !newOrder.customerPhone ||
                !newOrder.customerAddress
              }
            >
              Create Order
            </Button>
          </DialogActions>
        </Dialog>

        {/* Create Delivery Guy Dialog */}
        <Dialog open={openCreateDeliveryGuy} onClose={() => setOpenCreateDeliveryGuy(false)}>
          <DialogTitle>Create New Delivery Guy</DialogTitle>
          <DialogContent>
            <DialogContentText mb={2}>
              Enter the delivery guy's information below:
            </DialogContentText>

            <Stack spacing={2} mt={1}>
              <TextField
                autoFocus
                margin="dense"
                name="name"
                label="Full Name"
                type="text"
                fullWidth
                variant="outlined"
                value={newDeliveryGuy.name}
                onChange={handleDeliveryGuyInputChange}
                helperText="This is for display purposes"
              />

              <TextField
                margin="dense"
                name="username"
                label="Username"
                type="text"
                fullWidth
                variant="outlined"
                value={newDeliveryGuy.username}
                onChange={handleDeliveryGuyInputChange}
              />

              <TextField
                margin="dense"
                name="password"
                label="Password"
                type="password"
                fullWidth
                variant="outlined"
                value={newDeliveryGuy.password}
                onChange={handleDeliveryGuyInputChange}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCreateDeliveryGuy(false)}>Cancel</Button>
            <Button
              onClick={handleCreateDeliveryGuy}
              variant="contained"
              disabled={
                !newDeliveryGuy.name ||
                !newDeliveryGuy.username ||
                !newDeliveryGuy.password
              }
            >
              Create Delivery Guy
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Create Manager Dialog */}
        <Dialog open={openCreateManager} onClose={() => setOpenCreateManager(false)}>
          <DialogTitle>Create New Manager</DialogTitle>
          <DialogContent>
            <DialogContentText mb={2}>
              Enter the manager's information below:
            </DialogContentText>

            <Stack spacing={2} mt={1}>
              <TextField
                autoFocus
                margin="dense"
                name="name"
                label="Full Name"
                type="text"
                fullWidth
                variant="outlined"
                value={newManager.name}
                onChange={handleManagerInputChange}
                helperText="This is for display purposes"
              />

              <TextField
                margin="dense"
                name="username"
                label="Username"
                type="text"
                fullWidth
                variant="outlined"
                value={newManager.username}
                onChange={handleManagerInputChange}
              />

              <TextField
                margin="dense"
                name="password"
                label="Password"
                type="password"
                fullWidth
                variant="outlined"
                value={newManager.password}
                onChange={handleManagerInputChange}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCreateManager(false)}>Cancel</Button>
            <Button
              onClick={handleCreateManager}
              variant="contained"
              disabled={
                !newManager.name ||
                !newManager.username ||
                !newManager.password
              }
            >
              Create Manager
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Edit Order Dialog */}
        <Dialog open={openEditOrder} onClose={() => setOpenEditOrder(false)}>
          <DialogTitle>Edit Order</DialogTitle>
          <DialogContent>
            <DialogContentText mb={2}>
              Update the order details below:
            </DialogContentText>
            
            <Stack spacing={2} mt={1}>
              <TextField
                margin="dense"
                name="customerName"
                label="Customer Name"
                type="text"
                fullWidth
                variant="outlined"
                value={editingOrder?.customerName || ''}
                onChange={handleEditInputChange}
              />
              
              <TextField
                margin="dense"
                name="customerPhone"
                label="Customer Phone"
                type="tel"
                fullWidth
                variant="outlined"
                value={editingOrder?.customerPhone || ''}
                onChange={handleEditInputChange}
              />
              
              <TextField
                margin="dense"
                name="customerAddress"
                label="Customer Address"
                type="text"
                fullWidth
                variant="outlined"
                value={editingOrder?.customerAddress || ''}
                onChange={handleEditInputChange}
              />
              
              <TextField
                margin="dense"
                name="deliveryNotes"
                label="Delivery Notes"
                type="text"
                fullWidth
                variant="outlined"
                multiline
                rows={3}
                value={editingOrder?.deliveryNotes || ''}
                onChange={handleEditInputChange}
              />
              
              <Typography variant="subtitle1" gutterBottom>
                Gas Cylinders:
              </Typography>
              
              <TextField
                margin="dense"
                name="cylinders.50kg"
                label="50kg Cylinders"
                type="number"
                fullWidth
                variant="outlined"
                value={editingOrder?.cylinders?.['50kg'] || 0}
                onChange={(e) => handleEditCylinderChange('50kg', e.target.value)}
                inputProps={{ min: 0 }}
              />
              
              <TextField
                margin="dense"
                name="cylinders.13kg"
                label="13kg Cylinders"
                type="number"
                fullWidth
                variant="outlined"
                value={editingOrder?.cylinders?.['13kg'] || 0}
                onChange={(e) => handleEditCylinderChange('13kg', e.target.value)}
                inputProps={{ min: 0 }}
              />
              
              <FormControl fullWidth margin="dense">
                <InputLabel>Assign To (Optional)</InputLabel>
                <Select
                  value={editingOrder?.assignedTo?.id || ''}
                  label="Assign To (Optional)"
                  onChange={(e) => {
                    const userId = e.target.value;
                    // Find the user object from deliveryUsers
                    const user = deliveryUsers.find(u => u.id === parseInt(userId));
                    setEditingOrder(prev => ({
                      ...prev,
                      assignedTo: user || null
                    }));
                  }}
                >
                  <MenuItem value="">
                    <em>Not assigned</em>
                  </MenuItem>
                  {deliveryUsers.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.username}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenEditOrder(false)}>Cancel</Button>
            <Button 
              onClick={handleUpdateOrder} 
              variant="contained"
              disabled={
                !editingOrder?.customerName || 
                !editingOrder?.customerPhone || 
                !editingOrder?.customerAddress
              }
            >
              Update Order
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default AdminDashboard;