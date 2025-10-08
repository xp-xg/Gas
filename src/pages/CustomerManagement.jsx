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
  Alert,
  Stack,
  Box,
  Grid
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import customerService from '../services/customer.service';

const CustomerManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openCreateCustomer, setOpenCreateCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    address: '',
    phone: ''
  });

  const [editingCustomer, setEditingCustomer] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await customerService.getAllCustomers();
      setCustomers(response.data);
    } catch (err) {
      setError('Failed to fetch customers');
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCustomer = async () => {
    try {
      if (editingCustomer) {
        await customerService.updateCustomer(editingCustomer.id, newCustomer);
        setSuccess('Customer updated successfully');
      } else {
        await customerService.createCustomer(newCustomer);
        setSuccess('Customer created successfully');
      }
      fetchData();
      setOpenCreateCustomer(false);
      setNewCustomer({
        name: '',
        email: '',
        address: '',
        phone: ''
      });
      setEditingCustomer(null);
    } catch (err) {
      setError('Failed to save customer');
      console.error('Error saving customer:', err);
    }
  };

  const handleOpenCreateDialog = () => {
    setEditingCustomer(null);
    setNewCustomer({ name: '', email: '', address: '', phone: '' });
    setOpenCreateCustomer(true);
  };

  const handleOpenEditDialog = (customer) => {
    setEditingCustomer(customer);
    setNewCustomer(customer);
    setOpenCreateCustomer(true);
  };

  const handleDeleteCustomer = async (customerId) => {
    if (window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
      try {
        await customerService.deleteCustomer(customerId);
        fetchData();
        setSuccess('Customer deleted successfully');
      } catch (err) {
        setError('Failed to delete customer');
        console.error('Error deleting customer:', err);
      }
    }
  };

  const handleCustomerInputChange = (e) => {
    const { name, value } = e.target;
    setNewCustomer(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Show approval status column only to admin users
  const showApprovalStatus = user && user.role.includes('ADMIN');

  return (
    <Container maxWidth="lg">
      <Box my={4}>
        <Grid container alignItems="center" justifyContent="space-between" mb={3}>
          <Grid item>
            <Typography variant="h4" component="h1" gutterBottom>
              Customer Management
            </Typography>
          </Grid>
          <Grid item display="flex" gap={1}>
            {user && user.role.includes('ADMIN') && (
              <Button
                variant="outlined"
                onClick={() => navigate('/unapproved-customers')}
              >
                Unapproved Customers
              </Button>
            )}
            <Button
              variant="outlined"
              onClick={() => navigate('/admin')}
            >
              Back to Admin Dashboard
            </Button>
          </Grid>
        </Grid>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Grid container justifyContent="flex-end" mb={3}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpenCreateDialog}
          >
            Create New Customer
          </Button>
        </Grid>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Phone</TableCell>
                {showApprovalStatus && <TableCell>Approved</TableCell>}
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>{customer.id}</TableCell>
                  <TableCell>{customer.name}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.address}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  {showApprovalStatus && (
                    <TableCell>
                      {customer.approved ? (
                        <span style={{ color: 'green' }}>Approved</span>
                      ) : (
                        <span style={{ color: 'red' }}>Pending</span>
                      )}
                    </TableCell>
                  )}
                  <TableCell>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpenEditDialog(customer)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDeleteCustomer(customer.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Create/Edit Customer Dialog */}
        <Dialog open={openCreateCustomer} onClose={() => setOpenCreateCustomer(false)}>
          <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Create New Customer'}</DialogTitle>
          <DialogContent>
            <DialogContentText mb={2}>
              {editingCustomer ? 'Edit the customer information below:' : "Enter the customer's information below:"}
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
                value={newCustomer.name}
                onChange={handleCustomerInputChange}
              />
              
              <TextField
                margin="dense"
                name="email"
                label="Email"
                type="email"
                fullWidth
                variant="outlined"
                value={newCustomer.email}
                onChange={handleCustomerInputChange}
              />
              
              <TextField
                margin="dense"
                name="address"
                label="Address"
                type="text"
                fullWidth
                variant="outlined"
                value={newCustomer.address}
                onChange={handleCustomerInputChange}
              />
              
              <TextField
                margin="dense"
                name="phone"
                label="Phone Number"
                type="text"
                fullWidth
                variant="outlined"
                value={newCustomer.phone}
                onChange={handleCustomerInputChange}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCreateCustomer(false)}>Cancel</Button>
            <Button 
              onClick={handleSaveCustomer} 
              variant="contained"
              disabled={
                !newCustomer.name || 
                !newCustomer.email || 
                !newCustomer.address ||
                !newCustomer.phone
              }
            >
              {editingCustomer ? 'Save Changes' : 'Create Customer'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default CustomerManagement;
