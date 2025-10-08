import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Alert,
  CardHeader
} from '@mui/material';
import orderService from '../services/order.service';

const DeliveryDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchMyDeliveries();
  }, []);

  const fetchMyDeliveries = async () => {
    try {
      setLoading(true);
      const response = await orderService.getMyDeliveries();
      setOrders(response.data);
    } catch (err) {
      setError('Failed to fetch deliveries');
      console.error('Error fetching deliveries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOrder = async (orderId) => {
    try {
      await orderService.completeOrder(orderId);
      setSuccess('Order completed successfully');
      // Refresh the list of deliveries
      fetchMyDeliveries();
    } catch (err) {
      setError('Failed to complete order');
      console.error('Error completing order:', err);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box my={4}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          My Deliveries
        </Typography>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {loading ? (
          <Typography variant="h6" align="center">Loading deliveries...</Typography>
        ) : orders.length === 0 ? (
          <Typography variant="h6" align="center">
            You have no assigned deliveries at the moment.
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {orders.map((order) => (
              <Grid item xs={12} sm={6} md={4} key={order.id}>
                <Card>
                  <CardHeader
                    title={`Order #${order.id}`}
                    subheader={`Status: ${
                order.status === 'PENDING' ? 'Pending' : 
                order.status === 'ASSIGNED' ? 'Assigned' : 
                order.status === 'COMPLETED' ? 'Completed' : 
                order.status === 'CANCELED' ? 'Canceled' : 
                order.status
              }`}
                  />
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {order.customerName}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      <strong>Address:</strong> {order.customerAddress}
                    </Typography>
                    {order.customerPhone && (
                      <Typography variant="body2" color="textSecondary" gutterBottom>
                        <strong>Phone:</strong> {order.customerPhone}
                      </Typography>
                    )}
                    {order.deliveryNotes && (
                      <Typography variant="body2" color="textSecondary">
                        <strong>Notes:</strong> {order.deliveryNotes}
                      </Typography>
                    )}
                    {order.cylinders && (
                      <Box mt={1}>
                        <Typography variant="body2" color="textSecondary">
                          <strong>Gas Cylinders:</strong>
                        </Typography>
                        {order.cylinders['50kg'] > 0 && (
                          <Typography variant="body2" color="textSecondary">
                            50kg: {order.cylinders['50kg']}
                          </Typography>
                        )}
                        {order.cylinders['13kg'] > 0 && (
                          <Typography variant="body2" color="textSecondary">
                            13kg: {order.cylinders['13kg']}
                          </Typography>
                        )}
                      </Box>
                    )}
                  </CardContent>
                  <CardActions>
                    <Button 
                      variant="contained" 
                      color="primary"
                      fullWidth
                      onClick={() => handleCompleteOrder(order.id)}
                      disabled={order.status === 'COMPLETED'}
                    >
                      {order.status === 'COMPLETED' ? 'Completed' : 'Mark as Completed'}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Container>
  );
};

export default DeliveryDashboard;