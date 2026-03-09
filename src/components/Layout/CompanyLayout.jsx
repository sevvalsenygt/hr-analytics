import { useState, useEffect } from "react";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  useMediaQuery,
  Button,
  Chip,
  Divider,
  ListItemButton,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Business,
  ChevronLeft,
  Logout,
  Work,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Groups as GroupsIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { companies } from "../../data/mockData";

const drawerWidth = 240;

function CompanyLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [companyInfo, setCompanyInfo] = useState(null);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    // Kullanıcının bilgilerini localStorage'dan al
    const userDataFromStorage = JSON.parse(
      localStorage.getItem("user") || "{}"
    );
    setUserData(userDataFromStorage);
  }, []);

  useEffect(() => {
    // Kullanıcının şirket bilgilerini al
    if (userData && userData.companyId) {
      const company = companies.find((c) => c.id === userData.companyId);
      setCompanyInfo(company);
    }
  }, [userData]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/company/dashboard" },
    { text: "Company Information", icon: <Business />, path: "/company/profile" },
    { text: "Departments", icon: <GroupsIcon />, path: "/company/departments" },
    { text: "Jobs", icon: <Work />, path: "/company/jobs" },
    { text: "New Job Post", icon: <AddIcon />, path: "/company/jobs/create" },
  ];

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const drawer = (
    <Box>
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <DashboardIcon sx={{ mr: 1 }} />
          <Typography variant="h6" noWrap component="div">
            HR Analytics
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={handleDrawerToggle}>
            <ChevronLeft />
          </IconButton>
        )}
      </Toolbar>
      <Box sx={{ px: 2, py: 1 }}>
        <Chip
          label="Company Director"
          color="primary"
          variant="outlined"
          sx={{ width: "100%" }}
        />
        {companyInfo && (
          <Typography variant="body2" sx={{ mt: 1, fontWeight: "bold" }}>
            {companyInfo.name}
          </Typography>
        )}
      </Box>
      <Divider sx={{ my: 1 }} />
      <List>
        {menuItems.map((item) => (
          <ListItem
            component="div"
            key={item.text}
            sx={{
              backgroundColor:
                location.pathname === item.path
                  ? "rgba(0, 0, 0, 0.04)"
                  : "transparent",
              "&:hover": {
                backgroundColor: "rgba(0, 0, 0, 0.08)",
              },
            }}
          >
            <ListItemButton
              onClick={() => {
                navigate(item.path);
                if (isMobile) setMobileOpen(false);
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div">
              {menuItems.find((item) => item.path === location.pathname)
                ?.text || "Company Management"}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography variant="body2" color="inherit" sx={{ mr: 2 }}>
              {userData?.fullName || ""}
            </Typography>
            <Button
              color="inherit"
              onClick={handleLogout}
              startIcon={<Logout />}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        {/* Mobil Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Mobil performansı için önemli
          }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>

        {/* Desktop Drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: "64px",
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}

export default CompanyLayout;
