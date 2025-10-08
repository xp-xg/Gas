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
import userService from '../services/user.service';

const DeliveryGuysManagement = () => {
  const navigate = useNavigate();
  const [deliveryGuys, setDeliveryGuys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openCreateDeliveryGuy, setOpenCreateDeliveryGuy] = useState(false);
  const [newDeliveryGuy, setNewDeliveryGuy] = useState({
    fullName: '',
    username: '',
    password: ''
  });
  const [editingDeliveryGuy, setEditingDeliveryGuy] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Get all delivery guys
      const deliveryGuysResponse = await userService.getAllUsers();
      const allUsers = deliveryGuysResponse.data;
      // Filter to only delivery guys
      const deliveryGuysList = allUsers.filter(user => user.role === 'DELIVERY_GUY').map(user => ({
        ...user,
        fullName: user.fullName || user.username // Assuming fullName might be stored or derived
      }));
      setDeliveryGuys(deliveryGuysList);
    } catch (err) {
      setError('Failed to fetch delivery guys');
      console.error('Error fetching delivery guys:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDeliveryGuy = async () => {
    try {
      const userData = {
        username: newDeliveryGuy.username,
        password: newDeliveryGuy.password,
        fullName: newDeliveryGuy.fullName,
      };

      if (editingDeliveryGuy) {
        await userService.updateUser(editingDeliveryGuy.id, userData);
        setSuccess('Delivery guy updated successfully');
      } else {
        await userService.createDeliveryUser(userData);
        setSuccess('Delivery guy created successfully');
      }

      fetchData();
      setOpenCreateDeliveryGuy(false);
      setNewDeliveryGuy({
        fullName: '',
        username: '',
        password: ''
      });
      setEditingDeliveryGuy(null);
    } catch (err) {
      setError('Failed to save delivery guy');
      console.error('Error saving delivery guy:', err);
    }
  };

  const handleOpenCreateDialog = () => {
    setEditingDeliveryGuy(null);
    setNewDeliveryGuy({ fullName: '', username: '', password: '' });
    setOpenCreateDeliveryGuy(true);
  };

  const handleOpenEditDialog = (user) => {
    setEditingDeliveryGuy(user);
    setNewDeliveryGuy({ fullName: user.fullName, username: user.username, password: '' }); // Password should not be pre-filled for security
    setOpenCreateDeliveryGuy(true);
  };

  const handleDeleteDeliveryGuy = async (userId) => {
    if (window.confirm('Are you sure you want to delete this delivery guy? This action cannot be undone.')) {
      try {
        await userService.deleteDeliveryUser(userId);

        // Refresh the data after successful deletion
        fetchData();

        setSuccess('Delivery guy deleted successfully');
      } catch (err) {
        setError('Failed to delete delivery guy');
        console.error('Error deleting delivery guy:', err);
      }
    }
  };

  const handleDeliveryGuyInputChange = (e) => {
    const { name, value } = e.target;
    setNewDeliveryGuy(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <Container maxWidth="lg">
      <Box my={4}>
        <Grid container alignItems="center" justifyContent="space-between" mb={3}>
          <Grid item>
            <Typography variant="h4" component="h1" gutterBottom>
              Delivery Guys Management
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

        <Grid container justifyContent="flex-end" mb={3}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpenCreateDialog}
          >
            Create New Delivery Guy
          </Button>
        </Grid>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Full Name</TableCell>
                <TableCell>Username</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deliveryGuys.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.id}</TableCell>
                  <TableCell>{user.fullName}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpenEditDialog(user)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDeleteDeliveryGuy(user.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Create/Edit Delivery Guy Dialog */}
        <Dialog open={openCreateDeliveryGuy} onClose={() => setOpenCreateDeliveryGuy(false)}>
          <DialogTitle>{editingDeliveryGuy ? 'Edit Delivery Guy' : 'Create New Delivery Guy'}</DialogTitle>
          <DialogContent>
            <DialogContentText mb={2}>
              {editingDeliveryGuy ? 'Edit the delivery guys information below:' : 'Enter the delivery guys information below:'}
            </DialogContentText>

            <Stack spacing={2} mt={1}>
              <TextField
                autoFocus
                margin="dense"
                name="fullName"
                label="Full Name"
                type="text"
                fullWidth
                variant="outlined"
                value={newDeliveryGuy.fullName}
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
                helperText={editingDeliveryGuy ? 'Leave blank to keep current password' : ''}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCreateDeliveryGuy(false)}>Cancel</Button>
            <Button
              onClick={handleSaveDeliveryGuy}
              variant="contained"
              disabled={
                !newDeliveryGuy.fullName ||
                !newDeliveryGuy.username ||
                (!editingDeliveryGuy && !newDeliveryGuy.password)
              }
            >
              {editingDeliveryGuy ? 'Save Changes' : 'Create Delivery Guy'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default DeliveryGuysManagement;