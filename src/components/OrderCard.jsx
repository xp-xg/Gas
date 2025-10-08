import React from 'react';
import { Card, CardContent, Typography, Button, TextField, Box } from '@mui/material';

const OrderCard = ({ order, onAssign, onComplete, isAdmin }) => {
  const [userId, setUserId] = React.useState('');

  return (
    <Card>
      <CardContent>
        <Box mb={2}>
          <Typography variant="h6">Order #{order.id}</Typography>
          <Typography>Status: {order.status}</Typography>
        </Box>
        <Typography>Customer: {order.customer?.name || 'N/A'}</Typography>
        <Typography>Address: {order.customer?.address || 'N/A'}</Typography>
        <Typography>Phone: {order.customer?.phone || 'N/A'}</Typography>
        {isAdmin && order.status === 'PENDING' && (
          <div style={{ marginTop: '10px' }}>
            <TextField
              label="User ID"
              size="small"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              style={{ marginRight: '10px' }}
            />
            <Button 
              onClick={() => onAssign(order.id, userId)} 
              variant="contained" 
              size="small"
            >
              Assign
            </Button>
          </div>
        )}
        {!isAdmin && order.status === 'ASSIGNED' && (
          <div style={{ marginTop: '10px' }}>
            <Button 
              onClick={() => onComplete(order.id)} 
              variant="contained" 
              color="primary"
            >
              Mark as Complete
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OrderCard;
