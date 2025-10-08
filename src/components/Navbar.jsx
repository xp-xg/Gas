import React from 'react';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" style={{ flexGrow: 1 }}>
          Gas Delivery Tracking System
        </Typography>
        {user && (user.role.includes('ADMIN') || user.role.includes('MANAGER')) && (
          <Button color="inherit" onClick={() => navigate('/customer-management')}>
            Customer Management
          </Button>
        )}
        {user && user.role.includes('ADMIN') && (
          <Button color="inherit" onClick={() => navigate('/unapproved-customers')}>
            Unapproved Customers
          </Button>
        )}
        {user && user.role.includes('ADMIN') && (
          <Button color="inherit" onClick={() => navigate('/delivery-guys')}>
            Delivery Guys Management
          </Button>
        )}
        {user && (
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
