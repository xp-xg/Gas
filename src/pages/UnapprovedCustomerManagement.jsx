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
  Alert,
  Box,
  Grid
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import customerService from '../services/customer.service';

const UnapprovedCustomerManagement = () => {
  const navigate = useNavigate();
  const [unapprovedCustomers, setUnapprovedCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await customerService.getUnapprovedCustomers();
      setUnapprovedCustomers(response.data);
    } catch (err) {
      setError('Failed to fetch unapproved customers');
      console.error('Error fetching unapproved customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveCustomer = async (customerId) => {
    try {
      await customerService.approveCustomer(customerId);
      setSuccess('Customer approved successfully');
      // Refresh the list after approval
      fetchData();
    } catch (err) {
      setError('Failed to approve customer');
      console.error('Error approving customer:', err);
    }
  };

  const handleRejectCustomer = (customerId) => {
    // For now, this is just a placeholder - we could implement customer deletion
    // or some other rejection mechanism later
    if (window.confirm('Are you sure you want to reject this customer?')) {
      customerService.deleteCustomer(customerId).then(() => {
        setSuccess('Customer rejected (deleted) successfully');
        fetchData();
      }).catch(err => {
        setError('Failed to reject customer');
        console.error('Error rejecting customer:', err);
      });
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Typography variant="h4" component="h1" gutterBottom align="center" mt={4}>
          Loading unapproved customers...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box my={4}>
        <Grid container alignItems="center" justifyContent="space-between" mb={3}>
          <Grid item>
            <Typography variant="h4" component="h1" gutterBottom>
              Unapproved Customers
            </Typography>
          </Grid>
          <Grid item>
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

        {unapprovedCustomers.length === 0 ? (
          <Typography variant="h6" align="center" color="textSecondary" mt={4}>
            No unapproved customers at the moment.
          </Typography>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Address</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {unapprovedCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>{customer.id}</TableCell>
                    <TableCell>{customer.name}</TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell>{customer.address}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        color="success"
                        onClick={() => handleApproveCustomer(customer.id)}
                      >
                        Approve
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => handleRejectCustomer(customer.id)}
                        sx={{ ml: 1 }}
                      >
                        Reject
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Container>
  );
};

export default UnapprovedCustomerManagement;